import './ui.js';
import { fetchProjects, updateProjectStage, ALLOWED_STAGES } from '../src/services/projectService.js';

var CRAFTIQUE = window.CRAFTIQUE = window.CRAFTIQUE || {};

CRAFTIQUE.projectsCache = [];
CRAFTIQUE._pendingProjectActions = new Set();
CRAFTIQUE.ALLOWED_STAGES = ALLOWED_STAGES;

function escP(v) {
  return typeof CRAFTIQUE.escapeHtml === "function" ? CRAFTIQUE.escapeHtml(v) : String(v || "");
}

function normalizeProjectRecord(p) {
  if (!p) return null;
  var rawId = p.id || (p._id ? String(p._id) : "");
  var rawStage = ALLOWED_STAGES.includes(p.stage) ? p.stage : "Inception";
  var rawStatus = p.status || (rawStage === "Handover" ? "completed" : "active");
  return {
    id: rawId,
    _id: rawId,
    requestId: p.requestId ? String(p.requestId) : "",
    quoteId: p.quoteId ? String(p.quoteId) : "",
    homeownerId: p.homeownerId || "",
    homeownerName: p.homeownerName || "Homeowner",
    providerId: p.providerId || "",
    providerName: p.providerName || "Assigned Provider",
    providerRole: p.providerRole || "builder",
    title: p.title || "Untitled Project",
    projectType: p.projectType || "General Construction",
    location: p.location || "Chandigarh",
    budget: Number(p.budget || 0),
    timeline: p.timeline || "3 Months",
    scope: p.scope || "",
    notes: p.notes || "",
    stage: rawStage,
    status: rawStatus,
    createdAt: p.createdAt || new Date().toISOString()
  };
}

function getStageProgress(stage) {
  var idx = ALLOWED_STAGES.indexOf(stage);
  if (idx === -1) return 15;
  var percentages = [16, 33, 50, 68, 85, 100];
  return percentages[idx] || 16;
}

function getNextSequentialStage(currentStage) {
  var idx = ALLOWED_STAGES.indexOf(currentStage);
  if (idx === -1) return ALLOWED_STAGES[0];
  if (idx >= ALLOWED_STAGES.length - 1) return null;
  return ALLOWED_STAGES[idx + 1];
}

CRAFTIQUE.syncProjectsFromBackend = async function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser) return [];

  try {
    if (currentUser.token) {
      var remoteProjects = await fetchProjects();
      var normalizedRemote = remoteProjects.map(normalizeProjectRecord).filter(Boolean);
      CRAFTIQUE.projectsCache = normalizedRemote;
      CRAFTIQUE.setData(CRAFTIQUE.keys.PROJECTS, normalizedRemote);
      return normalizedRemote;
    }
  } catch (err) {
    console.warn("Project sync fallback:", err.message);
  }

  var fallback = CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []).map(normalizeProjectRecord).filter(Boolean);
  CRAFTIQUE.projectsCache = fallback;
  return fallback;
};

CRAFTIQUE.advanceProjectStage = async function (projectId, targetStage) {
  if (!projectId || !targetStage) return;
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser) return;

  var actionKey = "stage:" + projectId;
  if (CRAFTIQUE._pendingProjectActions.has(actionKey)) return;
  CRAFTIQUE._pendingProjectActions.add(actionKey);

  try {
    var allProjects = (CRAFTIQUE.projectsCache && CRAFTIQUE.projectsCache.length > 0)
      ? CRAFTIQUE.projectsCache.slice()
      : CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []).map(normalizeProjectRecord).filter(Boolean);

    var targetIndex = allProjects.findIndex(function (p) {
      return p && String(p.id) === String(projectId);
    });

    if (targetIndex === -1) return;

    var proj = allProjects[targetIndex];
    var currentIdx = ALLOWED_STAGES.indexOf(proj.stage);
    var nextIdx = ALLOWED_STAGES.indexOf(targetStage);

    if (proj.stage === "Handover") {
      CRAFTIQUE.showToast("Handover is terminal. Completed projects cannot be modified.", "warning");
      return;
    }
    if (nextIdx !== currentIdx + 1) {
      CRAFTIQUE.showToast("Stages must advance sequentially without skipping or regressing.", "error");
      return;
    }

    try {
      if (currentUser.token && !String(projectId).startsWith("project_")) {
        await updateProjectStage(projectId, targetStage);
      }
    } catch (err) {
      CRAFTIQUE.showToast(err.message || "Failed to advance project stage.", "error");
      return;
    }

    proj.stage = targetStage;
    if (targetStage === "Handover") {
      proj.status = "completed";
    }

    allProjects[targetIndex] = proj;
    CRAFTIQUE.setData(CRAFTIQUE.keys.PROJECTS, allProjects);
    CRAFTIQUE.projectsCache = allProjects;

    CRAFTIQUE.showToast('Project advanced to "' + targetStage + '".', "success");

    if (currentUser.role === "homeowner") {
      CRAFTIQUE.renderHomeownerProjects();
    } else {
      CRAFTIQUE.renderProviderProjects();
    }
  } finally {
    CRAFTIQUE._pendingProjectActions.delete(actionKey);
  }
};

CRAFTIQUE.getHomeownerProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return [];
  }
  var allProjects = (CRAFTIQUE.projectsCache && CRAFTIQUE.projectsCache.length > 0)
    ? CRAFTIQUE.projectsCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []).map(normalizeProjectRecord).filter(Boolean);

  return allProjects.filter(function (p) {
    if (!p) return false;
    return String(p.homeownerId) === String(currentUser.id);
  });
};

CRAFTIQUE.getProviderProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return [];
  }
  var allProjects = (CRAFTIQUE.projectsCache && CRAFTIQUE.projectsCache.length > 0)
    ? CRAFTIQUE.projectsCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []).map(normalizeProjectRecord).filter(Boolean);

  return allProjects.filter(function (p) {
    if (!p) return false;
    return String(p.providerId) === String(currentUser.id);
  });
};

function buildProjectCardHtml(proj, viewerRole) {
  var progress = getStageProgress(proj.stage);
  var nextStage = getNextSequentialStage(proj.stage);
  var isCompleted = proj.stage === "Handover" || proj.status === "completed";
  var formattedBudget = proj.budget ? ("₹" + Number(proj.budget).toLocaleString("en-IN")) : "";

  var stagePillsHtml = ALLOWED_STAGES.map(function (st, idx) {
    var currentIdx = ALLOWED_STAGES.indexOf(proj.stage);
    var pillClass = "bg-[#171b20] text-[#a9a7a1]/50 border-white/5";
    if (idx < currentIdx || isCompleted) {
      pillClass = "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    } else if (idx === currentIdx) {
      pillClass = "bg-[#c8a46a]/20 text-[#c8a46a] border-[#c8a46a]/50 font-bold";
    }
    return '<span class="px-2 py-0.5 rounded text-[9px] font-mono border ' + pillClass + '">' + (idx + 1) + '. ' + st + '</span>';
  }).join("");

  var actionBtnHtml = "";
  if (isCompleted) {
    actionBtnHtml = '<span class="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold uppercase">✓ Handover Complete</span>';
  } else if (nextStage) {
    actionBtnHtml =
      '<button type="button" data-action="advance-project-stage" data-project-id="' + escP(proj.id) + '" data-next-stage="' + escP(nextStage) + '" class="btn-arch-primary rounded-full px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer">' +
      'Advance to ' + escP(nextStage) + ' →' +
      '</button>';
  }

  var counterpartText = viewerRole === "homeowner"
    ? ("Provider: " + (proj.providerName || "Verified Provider"))
    : ("Client: " + (proj.homeownerName || "Homeowner"));

  return (
    '<div class="p-5 rounded-2xl bg-[#121518] border border-white/10 space-y-3.5">' +
    '  <div class="flex items-center justify-between gap-2">' +
    '    <span class="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#a9a7a1] text-[9px] font-mono uppercase">' +
    escP(proj.location || "Chandigarh") +
    '    </span>' +
    '    <span class="text-xs font-mono font-bold ' + (isCompleted ? "text-emerald-400" : "text-[#c8a46a]") + '">' + progress + '% Complete</span>' +
    '  </div>' +
    '  <div>' +
    '    <h4 class="font-editorial text-lg font-normal text-[#f1ede5]">' + escP(proj.title || "Construction Project") + '</h4>' +
    '    <div class="flex items-center justify-between text-xs text-[#a9a7a1] font-light mt-0.5">' +
    '      <span>' + escP(counterpartText) + '</span>' +
    (formattedBudget ? '<span class="font-mono text-[#c8a46a]">' + escP(formattedBudget) + '</span>' : '') +
    '    </div>' +
    '  </div>' +
    '  <div class="space-y-1.5 font-light">' +
    '    <div class="flex justify-between text-[11px]">' +
    '      <span class="text-[#a9a7a1]">Current Stage: <strong class="text-[#f1ede5] font-mono">' + escP(proj.stage) + '</strong></span>' +
    '      <span class="text-[#c8a46a] font-mono">' + progress + '%</span>' +
    '    </div>' +
    '    <div class="w-full bg-[#171b20] h-1.5 rounded-full overflow-hidden">' +
    '      <div class="' + (isCompleted ? "bg-emerald-400" : "bg-[#c8a46a]") + ' h-1.5 rounded-full transition-all" style="width: ' + progress + '%"></div>' +
    '    </div>' +
    '  </div>' +
    '  <div class="flex flex-wrap gap-1 pt-1">' +
    stagePillsHtml +
    '  </div>' +
    '  <div class="pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">' +
    '    <span class="text-[10px] font-mono text-[#a9a7a1]">Timeline: ' + escP(proj.timeline || "Active") + '</span>' +
    actionBtnHtml +
    '  </div>' +
    '</div>'
  );
}

CRAFTIQUE.renderHomeownerProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return;
  }

  var myProjects = CRAFTIQUE.getHomeownerProjects();
  var activeProjects = myProjects.filter(function (p) {
    return p && (p.status === "active" || p.status === "completed");
  });

  var sortedProjects = activeProjects.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  var statActive = document.getElementById("stat-homeowner-active-projects");
  var statActiveSub = document.getElementById("stat-homeowner-active-projects-sub");
  var insightTitle = document.getElementById("homeowner-project-insight-title");
  var insightLocation = document.getElementById("homeowner-project-insight-location");
  var insightStage = document.getElementById("homeowner-project-insight-stage");
  var countTitle = document.getElementById("homeowner-projects-count-title");
  var grid = document.getElementById("homeowner-projects-grid");
  var emptyState = document.getElementById("homeowner-projects-empty");

  if (statActive) {
    statActive.textContent = sortedProjects.length < 10 ? "0" + sortedProjects.length : String(sortedProjects.length);
  }

  if (statActiveSub) {
    if (sortedProjects.length > 0) {
      statActiveSub.textContent = sortedProjects[0].title + " (" + sortedProjects[0].stage + ")";
    } else {
      statActiveSub.textContent = "No active projects";
    }
  }

  if (insightTitle && insightLocation && insightStage) {
    if (sortedProjects.length > 0) {
      var latest = sortedProjects[0];
      insightTitle.textContent = latest.title || "Untitled Project";
      insightLocation.textContent = "Location: " + (latest.location || "On-site");
      insightStage.textContent = "Stage: " + (latest.stage || "Inception");
    } else {
      insightTitle.textContent = "No active projects";
      insightLocation.textContent = "Location: Direct Dispatch";
      insightStage.textContent = "Stage: In Planning";
    }
  }

  if (countTitle) {
    countTitle.textContent = "Active & Completed Projects (" + sortedProjects.length + ")";
  }

  if (!grid) return;

  if (sortedProjects.length === 0) {
    grid.innerHTML = "";
    grid.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  grid.classList.remove("hidden");
  if (emptyState) emptyState.classList.add("hidden");

  var html = "";
  for (var i = 0; i < sortedProjects.length; i++) {
    html += buildProjectCardHtml(sortedProjects[i], "homeowner");
  }
  grid.innerHTML = html;
};

CRAFTIQUE.renderProviderProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return;
  }

  var myProjects = CRAFTIQUE.getProviderProjects();
  var activeProjects = myProjects.filter(function (p) {
    return p && (p.status === "active" || p.status === "completed");
  });

  var sortedProjects = activeProjects.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  var statBuilder = document.getElementById("stat-builder-active-projects");
  var statBuilderSub = document.getElementById("stat-builder-active-projects-sub");
  var statPro = document.getElementById("stat-pro-active-projects");
  var statProSub = document.getElementById("stat-pro-active-projects-sub");
  var builderTitle = document.getElementById("builder-projects-count-title");
  var proTitle = document.getElementById("pro-projects-count-title");
  var listContainer = document.getElementById(currentUser.role === "builder" ? "builder-projects-list" : "pro-projects-list");

  if (statBuilder) {
    statBuilder.textContent = sortedProjects.length < 10 ? "0" + sortedProjects.length : String(sortedProjects.length);
  }
  if (statBuilderSub && sortedProjects.length > 0) {
    statBuilderSub.textContent = sortedProjects[0].title + " (" + sortedProjects[0].stage + ")";
  }

  if (statPro) {
    statPro.textContent = sortedProjects.length < 10 ? "0" + sortedProjects.length : String(sortedProjects.length);
  }
  if (statProSub && sortedProjects.length > 0) {
    statProSub.textContent = sortedProjects[0].title + " (" + sortedProjects[0].stage + ")";
  }

  if (builderTitle && sortedProjects.length > 0) {
    builderTitle.textContent = "Active Projects (" + sortedProjects.length + ")";
  }
  if (proTitle && sortedProjects.length > 0) {
    proTitle.textContent = "Current Projects (" + sortedProjects.length + ")";
  }

  if (listContainer && sortedProjects.length > 0) {
    var html = "";
    for (var i = 0; i < sortedProjects.length; i++) {
      html += buildProjectCardHtml(sortedProjects[i], currentUser.role);
    }
    listContainer.innerHTML = html;
  }
};

CRAFTIQUE.initializeProjectManagement = async function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser) return;

  await CRAFTIQUE.syncProjectsFromBackend();

  if (currentUser.role === "homeowner") {
    CRAFTIQUE.renderHomeownerProjects();
    var hoSection = document.getElementById("homeowner-projects-section");
    if (hoSection) {
      hoSection.addEventListener("click", function (e) {
        var btn = e.target.closest('button[data-action="advance-project-stage"]');
        if (btn) {
          var pId = btn.getAttribute("data-project-id");
          var nextSt = btn.getAttribute("data-next-stage");
          if (pId && nextSt) CRAFTIQUE.advanceProjectStage(pId, nextSt);
        }
      });
    }
  } else if (currentUser.role === "builder" || currentUser.role === "professional") {
    CRAFTIQUE.renderProviderProjects();
    var provSection = document.getElementById("active-projects") || document.getElementById("current-projects");
    if (provSection) {
      provSection.addEventListener("click", function (e) {
        var btn = e.target.closest('button[data-action="advance-project-stage"]');
        if (btn) {
          var pId = btn.getAttribute("data-project-id");
          var nextSt = btn.getAttribute("data-next-stage");
          if (pId && nextSt) CRAFTIQUE.advanceProjectStage(pId, nextSt);
        }
      });
    }
  }
};

export var getHomeownerProjects = CRAFTIQUE.getHomeownerProjects;
export var getProviderProjects = CRAFTIQUE.getProviderProjects;
export var renderHomeownerProjects = CRAFTIQUE.renderHomeownerProjects;
export var renderProviderProjects = CRAFTIQUE.renderProviderProjects;
export var initializeProjectManagement = CRAFTIQUE.initializeProjectManagement;
export var syncProjectsFromBackend = CRAFTIQUE.syncProjectsFromBackend;
export var advanceProjectStage = CRAFTIQUE.advanceProjectStage;

export default CRAFTIQUE;
