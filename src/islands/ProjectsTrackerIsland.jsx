import { useState, useEffect, useCallback, useRef } from "react";
import { fetchProjects, updateProjectStage, ALLOWED_STAGES } from "../services/projectService.js";

function getStageProgress(stage) {
  const idx = ALLOWED_STAGES.indexOf(stage);
  if (idx === -1) return 16;
  const percentages = [16, 33, 50, 68, 85, 100];
  return percentages[idx] || 16;
}

function getNextStage(stage) {
  const idx = ALLOWED_STAGES.indexOf(stage);
  if (idx === -1) return ALLOWED_STAGES[0];
  if (idx >= ALLOWED_STAGES.length - 1) return null;
  return ALLOWED_STAGES[idx + 1];
}

function normalizeProject(p) {
  if (!p) return null;
  const id = p.id || (p._id ? String(p._id) : "");
  const stage = ALLOWED_STAGES.includes(p.stage) ? p.stage : "Inception";
  const status = p.status || (stage === "Handover" ? "completed" : "active");
  return {
    id,
    requestId: p.requestId ? String(p.requestId) : "",
    quoteId: p.quoteId ? String(p.quoteId) : "",
    homeownerId: p.homeownerId || "",
    homeownerName: p.homeownerName || "Homeowner",
    providerId: p.providerId || "",
    providerName: p.providerName || "Assigned Provider",
    providerRole: p.providerRole || "builder",
    title: p.title || "Untitled Project",
    location: p.location || "Chandigarh",
    budget: Number(p.budget || 0),
    timeline: p.timeline || "3 Months",
    stage,
    status,
    createdAt: p.createdAt || new Date().toISOString()
  };
}

function syncPortalStatCounters(role, sortedProjects) {
  const countStr = sortedProjects.length < 10 ? `0${sortedProjects.length}` : String(sortedProjects.length);
  const latest = sortedProjects[0] || null;

  if (role === "homeowner") {
    const statActive = document.getElementById("stat-homeowner-active-projects");
    const statSub = document.getElementById("stat-homeowner-active-projects-sub");
    const insightTitle = document.getElementById("homeowner-project-insight-title");
    const insightLoc = document.getElementById("homeowner-project-insight-location");
    const insightStage = document.getElementById("homeowner-project-insight-stage");

    if (statActive) statActive.textContent = countStr;
    if (statSub) statSub.textContent = latest ? `${latest.title} (${latest.stage})` : "No active projects";
    if (insightTitle && insightLoc && insightStage) {
      insightTitle.textContent = latest ? latest.title : "No active projects";
      insightLoc.textContent = latest ? `Location: ${latest.location}` : "Location: Direct Dispatch";
      insightStage.textContent = latest ? `Stage: ${latest.stage}` : "Stage: In Planning";
    }
  } else if (role === "builder") {
    const stat = document.getElementById("stat-builder-active-projects");
    const sub = document.getElementById("stat-builder-active-projects-sub");
    const insightTitle = document.getElementById("builder-project-insight-title");
    const insightLoc = document.getElementById("builder-project-insight-location");
    const insightStage = document.getElementById("builder-project-insight-stage");
    if (stat) stat.textContent = countStr;
    if (sub) sub.textContent = latest ? `${latest.title} (${latest.stage})` : "No active projects";
    if (insightTitle && insightLoc && insightStage) {
      insightTitle.textContent = latest ? latest.title : "No active projects";
      insightLoc.textContent = latest ? `Location: ${latest.location}` : "Location: Pending assignment";
      insightStage.textContent = latest ? `${getStageProgress(latest.stage)}% ${latest.stage}` : "Stage: Awaiting award";
    }
  } else if (role === "professional") {
    const stat = document.getElementById("stat-pro-active-projects");
    const sub = document.getElementById("stat-pro-active-projects-sub");
    const insightTitle = document.getElementById("pro-project-insight-title");
    const insightLoc = document.getElementById("pro-project-insight-location");
    const insightStage = document.getElementById("pro-project-insight-stage");
    if (stat) stat.textContent = countStr;
    if (sub) sub.textContent = latest ? `${latest.title} (${latest.stage})` : "No active projects";
    if (insightTitle && insightLoc && insightStage) {
      insightTitle.textContent = latest ? latest.title : "No active projects";
      insightLoc.textContent = latest ? `Location: ${latest.location}` : "Location: Pending assignment";
      insightStage.textContent = latest ? `${getStageProgress(latest.stage)}% ${latest.stage}` : "Stage: Awaiting award";
    }
  }
  window.dispatchEvent(new CustomEvent("craftique:activity-updated"));
}

export default function ProjectsTrackerIsland({ role }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [advancingId, setAdvancingId] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadProjects = useCallback(async () => {
    const currentUser = window.CRAFTIQUE?.getCurrentUser?.();
    if (!currentUser) {
      if (isMountedRef.current) {
        setProjects([]);
        setLoading(false);
      }
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError("");
    }
    try {
      if (currentUser.token) {
        const remote = await fetchProjects();
        if (!isMountedRef.current) return;
        const normalized = (remote || []).map(normalizeProject).filter(Boolean);
        const sorted = normalized.sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        setProjects(sorted);
        if (window.CRAFTIQUE) {
          window.CRAFTIQUE.projectsCache = sorted;
          window.CRAFTIQUE.setData?.(window.CRAFTIQUE.keys.PROJECTS, sorted);
        }
        syncPortalStatCounters(role, sorted);
      } else if (isMountedRef.current) {
        setProjects([]);
        syncPortalStatCounters(role, []);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message || "Unable to synchronize projects from server.");
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [role]);

  useEffect(() => {
    loadProjects();
    const handleExternalUpdate = () => {
      loadProjects();
    };
    window.addEventListener("craftique:projects-updated", handleExternalUpdate);
    return () => window.removeEventListener("craftique:projects-updated", handleExternalUpdate);
  }, [loadProjects]);

  const handleAdvanceStage = async (project) => {
    const nextStage = getNextStage(project.stage);
    if (!nextStage || advancingId) return;

    setAdvancingId(project.id);
    setError("");
    try {
      const updated = await updateProjectStage(project.id, nextStage);
      const normalized = normalizeProject(updated);
      setProjects((prev) => {
        const nextList = prev.map((p) => (p.id === project.id ? normalized : p));
        syncPortalStatCounters(role, nextList);
        return nextList;
      });
      window.CRAFTIQUE?.showToast?.(`Project advanced to "${nextStage}".`, "success");
    } catch (err) {
      const msg = err.message || "Failed to advance project stage.";
      setError(msg);
      window.CRAFTIQUE?.showToast?.(msg, "error");
    } finally {
      setAdvancingId(null);
    }
  };

  const isHomeowner = role === "homeowner";
  const headingLabel = isHomeowner
    ? `Active & Completed Projects (${projects.length})`
    : role === "builder"
    ? `Active Projects (${projects.length})`
    : `Current Projects (${projects.length})`;
  const eyebrow = isHomeowner
    ? "EXECUTION TRACKER"
    : role === "builder"
    ? "ON-SITE EXECUTION"
    : "DESIGN COMMISSIONS";

  return (
    <div className="space-y-6" data-react-island="projects-tracker" data-portal-role={role}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <span className="text-[10px] font-mono font-bold text-[#c8a46a] uppercase tracking-[0.25em]">
            {eyebrow}
          </span>
          <h3 className={isHomeowner ? "font-editorial text-2xl sm:text-3xl font-light text-[#f1ede5]" : "font-editorial text-xl font-normal text-[#f1ede5]"}>
            {headingLabel}
          </h3>
          {isHomeowner && (
            <p className="text-xs text-[#a9a7a1] font-light mt-0.5">
              Monitor sequential construction stage progression from Inception through Handover.
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadProjects}
            disabled={loading}
            className="text-[10px] font-mono uppercase tracking-wider text-[#a9a7a1] hover:text-[#f1ede5] px-3 py-1.5 rounded-full bg-[#121518] border border-white/10 hover:border-[#c8a46a]/40 cursor-pointer transition-colors"
          >
            {loading ? "Syncing..." : "↻ Sync"}
          </button>
          <span className="text-[10px] font-mono text-[#c8a46a] px-3 py-1 rounded-full bg-[#c8a46a]/10 border border-[#c8a46a]/30">
            6-Stage Lifecycle
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center justify-between gap-2">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadProjects}
            className="underline uppercase text-[10px] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className={isHomeowner ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-4"}>
          <div className="p-5 rounded-2xl bg-[#121518] border border-white/10 space-y-3 animate-pulse">
            <div className="h-4 w-28 bg-white/10 rounded-full" />
            <div className="h-5 w-2/3 bg-white/10 rounded" />
            <div className="h-2 w-full bg-white/10 rounded-full" />
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="p-8 text-center bg-[#121518] rounded-2xl border border-white/10 space-y-3">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-[#c8a46a]/10 border border-[#c8a46a]/30 text-[#c8a46a] flex items-center justify-center font-bold text-base">
            ✦
          </div>
          <div className="space-y-1">
            <h4 className="font-editorial text-xl font-medium text-[#f4f0e8]">No Active Projects Yet</h4>
            <p className="text-sm text-[#c4c0b8] max-w-md mx-auto leading-relaxed">
              {isHomeowner
                ? "Accept a provider quote from your Proposal Inbox above to initialize a live construction project and track its 6-stage execution."
                : "Projects appear automatically once a homeowner accepts one of your submitted quotations."}
            </p>
          </div>
        </div>
      ) : (
        <div className={isHomeowner ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-4"}>
          {projects.map((proj) => {
            const progress = getStageProgress(proj.stage);
            const nextStage = getNextStage(proj.stage);
            const isCompleted = proj.stage === "Handover" || proj.status === "completed";
            const currentIdx = ALLOWED_STAGES.indexOf(proj.stage);
            const formattedBudget = proj.budget ? `₹${Number(proj.budget).toLocaleString("en-IN")}` : "";
            const counterpartText = isHomeowner
              ? `Provider: ${proj.providerName || "Verified Provider"}`
              : `Client: ${proj.homeownerName || "Homeowner"}`;

            return (
              <div key={proj.id} className="p-5 rounded-2xl bg-[#121518] border border-white/10 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#a9a7a1] text-[9px] font-mono uppercase">
                    {proj.location || "Chandigarh"}
                  </span>
                  <span className={`text-xs font-mono font-bold ${isCompleted ? "text-emerald-400" : "text-[#c8a46a]"}`}>
                    {progress}% Complete
                  </span>
                </div>

                <div>
                  <h4 className="font-editorial text-lg font-normal text-[#f1ede5]">{proj.title}</h4>
                  <div className="flex items-center justify-between text-xs text-[#a9a7a1] font-light mt-0.5">
                    <span>{counterpartText}</span>
                    {formattedBudget && <span className="font-mono text-[#c8a46a]">{formattedBudget}</span>}
                  </div>
                </div>

                <div className="space-y-1.5 font-light">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#a9a7a1]">
                      Current Stage: <strong className="text-[#f1ede5] font-mono">{proj.stage}</strong>
                    </span>
                    <span className="text-[#c8a46a] font-mono">{progress}%</span>
                  </div>
                  <div className="w-full bg-[#171b20] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`${isCompleted ? "bg-emerald-400" : "bg-[#c8a46a]"} h-1.5 rounded-full transition-all`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {ALLOWED_STAGES.map((st, idx) => {
                    let pillClass = "bg-[#171b20] text-[#a9a7a1]/50 border-white/5";
                    if (idx < currentIdx || isCompleted) {
                      pillClass = "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
                    } else if (idx === currentIdx) {
                      pillClass = "bg-[#c8a46a]/20 text-[#c8a46a] border-[#c8a46a]/50 font-bold";
                    }
                    return (
                      <span key={st} className={`px-2 py-0.5 rounded text-[9px] font-mono border ${pillClass}`}>
                        {idx + 1}. {st}
                      </span>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[10px] font-mono text-[#a9a7a1]">
                    Timeline: {proj.timeline || "Active"}
                  </span>
                  {isCompleted ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold uppercase">
                      ✓ Handover Complete
                    </span>
                  ) : nextStage ? (
                    <button
                      type="button"
                      disabled={advancingId === proj.id}
                      onClick={() => handleAdvanceStage(proj)}
                      className="btn-arch-primary rounded-full px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                      {advancingId === proj.id ? "Updating..." : `Advance to ${nextStage} →`}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
