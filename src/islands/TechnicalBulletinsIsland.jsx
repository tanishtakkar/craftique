import { useState, useEffect, useCallback } from "react";
import { fetchBulletins } from "../services/feedService.js";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "Structural", label: "Structural" },
  { id: "Architecture", label: "Architecture" },
  { id: "Interior", label: "Interior" },
  { id: "MEP", label: "MEP" }
];

export default function TechnicalBulletinsIsland() {
  const [category, setCategory] = useState("all");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const loadFeed = useCallback(async (selectedCategory, signal) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchBulletins(selectedCategory, { mode: "live", signal });
      if (!signal?.aborted) {
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (!signal?.aborted && err?.name !== "AbortError") {
        setError(err.message || "Unable to load architectural feed.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadFeed(category, controller.signal);
    return () => controller.abort();
  }, [category, refreshTick, loadFeed]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" data-react-island="technical-bulletins">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <span className="text-[11px] font-semibold text-[#c8a46a] uppercase tracking-[0.12em]">
            Industry Intelligence
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#f4f0e8] mt-0.5">
            Architectural &amp; Structural Bulletins
          </h2>
          <p className="text-sm text-[#c4c0b8] mt-1 leading-relaxed">
            Verified structural engineering bulletins, municipal code updates, and architectural advisories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div id="feed-category-filters" className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-feed-cat={cat.id}
                onClick={() => setCategory(cat.id)}
                className={
                  category === cat.id
                    ? "px-3 py-1.5 rounded-full bg-[#c8a46a] text-[#121518] font-bold cursor-pointer transition-colors"
                    : "px-3 py-1.5 rounded-full bg-[#121518] text-[#a9a7a1] hover:text-[#f1ede5] border border-white/10 cursor-pointer transition-colors"
                }
              >
                {cat.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            id="btn-refresh-feed"
            disabled={loading}
            onClick={() => setRefreshTick((t) => t + 1)}
            className="px-3 py-1.5 rounded-full bg-[#20252b] hover:bg-[#282e36] disabled:opacity-50 border border-[#c8a46a]/30 text-[#c8a46a] text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-colors"
          >
            {loading ? "Syncing..." : "Refresh Feed"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="p-8 text-center rounded-2xl bg-[#121518] border border-rose-500/30 space-y-3">
          <p className="text-xs text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="btn-arch-outline rounded-full px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider cursor-pointer"
          >
            Retry Feed
          </button>
        </div>
      ) : loading ? (
        <div id="bulletins-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="p-6 rounded-2xl bg-[#121518] border border-white/10 space-y-3 animate-pulse">
              <div className="h-4 w-24 bg-white/10 rounded-full" />
              <div className="h-5 w-3/4 bg-white/10 rounded" />
              <div className="h-12 w-full bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-[#121518] border border-white/10 space-y-2">
          <p className="text-sm font-editorial text-[#f1ede5]">
            No industry bulletins available right now.
          </p>
          <p className="text-xs text-[#a9a7a1] font-light">
            Verified architectural and construction updates will appear here when published.
          </p>
        </div>
      ) : (
        <div id="bulletins-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <article
              key={item.id || idx}
              className="p-6 rounded-2xl bg-[#121518] border border-white/10 hover:border-[#c8a46a]/30 flex flex-col justify-between space-y-4 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#c8a46a]/15 text-[#c8a46a] border border-[#c8a46a]/30 uppercase">
                    {item.category || "Architecture"}
                  </span>
                  <span className="text-[#a9a7a1]">{item.readTime || "4 min read"}</span>
                </div>
                <h3 className="font-editorial text-lg font-normal text-[#f1ede5] leading-snug">
                  {item.title || "Advisory"}
                </h3>
                <p className="text-xs text-[#a9a7a1] font-light leading-relaxed line-clamp-3">
                  {item.summary || ""}
                </p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#a9a7a1]">
                <span>{item.author || "CRAFTIQUE Network"}</span>
                <span className="text-[#c8a46a]">{item.date || "Live Feed"}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
