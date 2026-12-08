import './ui.js';
import './auth.js';
import { apiClient, normalizeApiError } from '../src/services/apiClient.js';
import { fetchBulletins } from '../src/services/feedService.js';
import { INITIAL_PROVIDERS } from '../src/data/mockData.js';

var CRAFTIQUE = window.CRAFTIQUE = window.CRAFTIQUE || {};

CRAFTIQUE.exploreState = {
  searchTerm: "",
  category: "all",
  sortBy: "recommended",
  feedCategory: "all"
};

CRAFTIQUE.providersCache = [];
CRAFTIQUE.requestsCache = [];
CRAFTIQUE._pendingRequestActions = new Set();

function esc(v) {
  return typeof CRAFTIQUE.escapeHtml === "function" ? CRAFTIQUE.escapeHtml(v) : String(v || "");
}

function normalizeStatusToUi(status) {
  if (!status) return "pending";
  var s = String(status).toLowerCase().trim();
  if (s === "scope approved" || s === "accepted") return "accepted";
  if (s === "declined" || s === "rejected") return "declined";
  return "pending";
}

function normalizeStatusToBackend(status) {
  var s = String(status || "").toLowerCase().trim();
  if (s === "accepted" || s === "scope approved") return "Scope Approved";
  if (s === "declined" || s === "rejected") return "Declined";
  if (s === "under evaluation") return "Under Evaluation";
  return "Pending Review";
}

function normalizeRequestRecord(r) {
  if (!r) return null;
  var rawId = r.id || (r._id ? String(r._id) : "");
  var rawOwner = r.homeownerId || (r.createdBy ? String(r.createdBy) : "");
  var rawStatus = r.status || "Pending Review";
  var uiStatus = r.uiStatus || normalizeStatusToUi(rawStatus);
  return {
    id: rawId,
    _id: rawId,
    homeownerId: rawOwner,
    createdBy: rawOwner,
    homeownerName: r.homeownerName || r.creatorName || "Homeowner",
    providerId: r.providerId || "",
    providerName: r.providerName || "Verified Network Provider",
    providerRole: r.providerRole || "builder",
    title: r.title || "Untitled Project",
    serviceType: r.serviceType || r.projectType || "General Construction",
    projectType: r.projectType || r.serviceType || "General Construction",
    location: r.location || "Chandigarh",
    budget: r.budget || "N/A",
    description: r.description || "",
    status: uiStatus,
    backendStatus: rawStatus,
    attachments: Array.isArray(r.attachments) ? r.attachments : [],
    createdAt: r.createdAt || new Date().toISOString()
  };
}

CRAFTIQUE.syncProvidersFromBackend = async function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (currentUser && (currentUser.role === "builder" || currentUser.role === "professional")) {
    CRAFTIQUE.providersCache = [];
    return [];
  }

  try {
    var response = await apiClient.get("/providers");
    if (response.data && Array.isArray(response.data.data)) {
      CRAFTIQUE.providersCache = response.data.data;
      var existingUsers = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
      for (var i = 0; i < response.data.data.length; i++) {
        var p = response.data.data[i];
        var idx = existingUsers.findIndex(function (u) { return u && u.id === p.id; });
        if (idx === -1) {
          existingUsers.push(p);
        } else {
          existingUsers[idx] = Object.assign({}, existingUsers[idx], p);
        }
      }
      CRAFTIQUE.setData(CRAFTIQUE.keys.USERS, existingUsers);
    }
  } catch (err) {
    if (err && err.response && err.response.status === 403) {
      CRAFTIQUE.providersCache = [];
      return [];
    }
    var localProviders = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []).filter(function (u) {
      return u && (u.role === "builder" || u.role === "professional");
    });
    if (localProviders.length > 0) {
      CRAFTIQUE.providersCache = localProviders;
    } else {
      CRAFTIQUE.providersCache = INITIAL_PROVIDERS.slice();
    }
  }
  return CRAFTIQUE.providersCache;
};

CRAFTIQUE.syncRequestsFromBackend = async function () {
  try {
    var response = await apiClient.get("/requests");
    if (response.data && Array.isArray(response.data.data)) {
      var backendRequests = response.data.data.map(normalizeRequestRecord).filter(Boolean);
      CRAFTIQUE.requestsCache = backendRequests;
      CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, backendRequests);
      return backendRequests;
    }
  } catch (err) {
    var fallbackLocal = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []).map(normalizeRequestRecord).filter(Boolean);
    CRAFTIQUE.requestsCache = fallbackLocal;
  }
  return CRAFTIQUE.requestsCache;
};

CRAFTIQUE.getProviders = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (currentUser && (currentUser.role === "builder" || currentUser.role === "professional")) {
    return [];
  }
  if (CRAFTIQUE.providersCache && CRAFTIQUE.providersCache.length > 0) {
    return CRAFTIQUE.providersCache;
  }
  var users = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
  return users.filter(function (user) {
    return user && (user.role === "builder" || user.role === "professional");
  });
};

CRAFTIQUE.renderProviderSkeletons = function () {
  var grid = document.getElementById("provider-grid");
  if (!grid) return;
  var cards = "";
  for (var i = 0; i < 6; i++) {
    cards +=
      '<div class="cq-skeleton-card" aria-hidden="true">' +
      '  <div class="h-[124px] p-5 bg-[#191d23] border-b border-white/5 flex items-center justify-between">' +
      '    <div class="cq-skeleton-bar w-14 h-14 rounded-2xl"></div>' +
      '    <div class="cq-skeleton-bar w-24 h-6 rounded-full"></div>' +
      '  </div>' +
      '  <div class="p-6 space-y-4">' +
      '    <div class="space-y-2">' +
      '      <div class="cq-skeleton-bar h-3 w-28"></div>' +
      '      <div class="cq-skeleton-bar h-6 w-3/4"></div>' +
      '    </div>' +
      '    <div class="space-y-2">' +
      '      <div class="cq-skeleton-bar h-3 w-full"></div>' +
      '      <div class="cq-skeleton-bar h-3 w-5/6"></div>' +
      '    </div>' +
      '    <div class="flex gap-2 pt-1">' +
      '      <div class="cq-skeleton-bar h-5 w-20 rounded-full"></div>' +
      '      <div class="cq-skeleton-bar h-5 w-24 rounded-full"></div>' +
      '    </div>' +
      '    <div class="pt-4 border-t border-white/10 flex items-center justify-between">' +
      '      <div class="cq-skeleton-bar h-4 w-24"></div>' +
      '      <div class="cq-skeleton-bar h-9 w-28 rounded-full"></div>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }
  grid.innerHTML = cards;
};

CRAFTIQUE.renderProviders = function (providers) {
  var grid = document.getElementById("provider-grid");
  var countEl = document.getElementById("provider-count");
  var heroMetricEl = document.getElementById("hero-provider-metric");
  if (!grid) {
    return;
  }

  var list = Array.isArray(providers) ? providers : [];

  if (countEl) {
    countEl.textContent = list.length;
  }
  if (heroMetricEl) {
    heroMetricEl.textContent = String(list.length);
  }

  if (list.length === 0) {
    grid.innerHTML =
      '<div class="col-span-full py-16 px-6 text-center bg-[#161a1f] border border-white/10 rounded-3xl space-y-3">' +
      '  <div class="w-12 h-12 mx-auto bg-[#20252b] text-[#c8a46a] flex items-center justify-center rounded-2xl border border-[#c8a46a]/30">' +
      '    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
      '      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />' +
      '    </svg>' +
      '  </div>' +
      '  <h3 class="font-editorial text-2xl font-normal text-[#f4f0e8]">No matching providers found</h3>' +
      '  <p class="text-sm text-[#a9a7a1] max-w-md mx-auto leading-relaxed">Adjust your search keywords or switch categories to explore available builders and design practices.</p>' +
      '</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    var initials = CRAFTIQUE.getInitials(p.name);
    var roleLabel = p.role === "builder" ? "Builder" : "Professional";
    var categoryLabel = p.category || roleLabel;
    var descriptionText = p.description || "";
    var locationText = (p.location && p.location.trim() !== "") ? p.location.trim() : "";
    var imageUrl = p.profileImage || p.logoUrl || p.image || "";

    var badgeHtml = "";
    if (p.verified === true) {
      var badgeCls = p.role === "builder"
        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
        : "bg-[#c8a46a]/15 border-[#c8a46a]/40 text-[#e0c08a]";
      var badgeText = p.role === "builder" ? "Verified Builder" : "Verified Studio";
      badgeHtml = '<span class="relative z-10 px-3 py-1 border text-[11px] font-medium rounded-full backdrop-blur-sm ' + badgeCls + '">' + badgeText + '</span>';
    }

    var mediaInner = imageUrl
      ? '<img src="' + esc(imageUrl) + '" alt="' + esc(p.name) + '" class="cq-provider-media-img" loading="lazy" />' +
        '<div class="relative z-10 ml-auto">' + badgeHtml + '</div>'
      : '<div class="cq-provider-monogram" aria-hidden="true">' + esc(initials) + '</div>' +
        '<div class="relative z-10 flex flex-col items-end gap-2">' +
        badgeHtml +
        (locationText ? '<span class="text-[11px] text-[#c4c0b8] bg-[#121518]/80 border border-white/10 px-2.5 py-0.5 rounded-full">' + esc(locationText) + '</span>' : '') +
        '</div>';

    var specialtiesHtml = "";
    if (Array.isArray(p.specialties) && p.specialties.length > 0) {
      var tags = p.specialties.slice(0, 3).map(function (sp) {
        return '<span class="px-2.5 py-1 rounded-lg bg-[#121518] border border-white/10 text-[11px] text-[#c4c0b8]">' + esc(sp) + '</span>';
      }).join("");
      specialtiesHtml = '<div class="flex flex-wrap gap-1.5 pt-1">' + tags + '</div>';
    }

    var metricsParts = [];
    if (p.rating !== undefined && p.rating !== null && String(p.rating).trim() !== "") {
      metricsParts.push('<span class="text-[#e0c08a] font-semibold">★ ' + esc(p.rating) + '</span>');
    }
    if (typeof p.completedProjects === "number" && p.completedProjects > 0) {
      metricsParts.push('<span>' + esc(p.completedProjects) + ' completed</span>');
    }
    var footerMetaHtml = metricsParts.length > 0
      ? '<div class="flex items-center gap-2 text-xs text-[#a9a7a1]">' + metricsParts.join('<span class="text-white/20">•</span>') + '</div>'
      : '<span class="text-xs text-[#a9a7a1]">' + esc(locationText || roleLabel) + '</span>';

    var delayMs = Math.min(i * 45, 270);

    html +=
      '<article class="cq-provider-card" style="--cq-stagger-delay:' + delayMs + 'ms;">' +
      '  <div>' +
      '    <div class="cq-provider-media">' + mediaInner + '</div>' +
      '    <div class="p-6 space-y-3.5">' +
      '      <div>' +
      '        <span class="cq-modal-section-label block mb-1">' + esc(categoryLabel) + '</span>' +
      '        <h3 class="font-editorial text-[1.5rem] font-medium text-[#f4f0e8] leading-snug">' + esc(p.name) + '</h3>' +
      '      </div>' +
      (descriptionText ? '      <p class="text-sm text-[#b9b5ad] leading-relaxed">' + esc(descriptionText) + '</p>' : '') +
      specialtiesHtml +
      '    </div>' +
      '  </div>' +
      '  <div class="px-6 py-4 border-t border-white/10 bg-[#14181d]/60 flex items-center justify-between gap-3">' +
      footerMetaHtml +
      '    <button type="button" data-action="view-profile" data-provider-id="' + esc(p.id) + '" class="cq-provider-cta">' +
      '      <span>View Profile</span>' +
      '      <span class="cq-provider-cta-arrow" aria-hidden="true">→</span>' +
      '    </button>' +
      '  </div>' +
      '</article>';
  }

  grid.innerHTML = html;
};

CRAFTIQUE.refreshProviderDirectory = function () {
  var allProviders = CRAFTIQUE.getProviders();

  var cat = (CRAFTIQUE.exploreState.category || "all").toLowerCase();
  var filtered = allProviders.filter(function (provider) {
    if (!provider) return false;
    var pRole = (provider.role || "").toLowerCase();
    var pCat = (provider.category || "").toLowerCase();
    var pDesc = (provider.description || "").toLowerCase();

    if (cat === "all") {
      return true;
    } else if (cat === "builders" || cat === "builder") {
      return pRole === "builder";
    } else if (cat === "architects" || cat === "architect") {
      return pCat.includes("architect") || pDesc.includes("architect");
    } else if (cat === "interior") {
      return pCat.includes("interior") || pDesc.includes("interior");
    } else if (cat === "electricians" || cat === "electrician") {
      return pCat.includes("electric") || pCat.includes("mep") || pDesc.includes("electric");
    } else if (cat === "carpenters" || cat === "carpenter") {
      return pCat.includes("carpent") || pDesc.includes("joinery") || pDesc.includes("millwork");
    } else if (cat === "plumbers" || cat === "plumber") {
      return pCat.includes("plumb") || pDesc.includes("sanitation");
    }
    return true;
  });

  var term = (CRAFTIQUE.exploreState.searchTerm || "").trim().toLowerCase();
  if (term !== "") {
    filtered = filtered.filter(function (p) {
      var nameMatch = (p.name || "").toLowerCase().includes(term);
      var catMatch = (p.category || "").toLowerCase().includes(term);
      var roleMatch = (p.role || "").toLowerCase().includes(term);
      var locMatch = (p.location || "").toLowerCase().includes(term);
      var descMatch = (p.description || "").toLowerCase().includes(term);
      return nameMatch || catMatch || roleMatch || locMatch || descMatch;
    });
  }

  var sorted = filtered.slice();
  var sortMode = CRAFTIQUE.exploreState.sortBy || "recommended";

  if (sortMode === "name") {
    sorted.sort(function (a, b) {
      var nameA = a.name || "";
      var nameB = b.name || "";
      return nameA.localeCompare(nameB);
    });
  } else if (sortMode === "recent") {
    sorted.sort(function (a, b) {
      var dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      var dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  CRAFTIQUE.renderProviders(sorted);
};

CRAFTIQUE.renderBulletinsFeed = async function (category) {
  var grid = document.getElementById("bulletins-grid");
  if (!grid) return;

  var activeCat = category || CRAFTIQUE.exploreState.feedCategory || "all";
  CRAFTIQUE.exploreState.feedCategory = activeCat;

  var filterContainer = document.getElementById("feed-category-filters");
  if (filterContainer) {
    var btns = filterContainer.querySelectorAll("button[data-feed-cat]");
    for (var b = 0; b < btns.length; b++) {
      var btnCat = btns[b].getAttribute("data-feed-cat");
      if (btnCat === activeCat) {
        btns[b].className = "px-3 py-1.5 rounded-full bg-[#c8a46a] text-[#121518] font-bold cursor-pointer";
      } else {
        btns[b].className = "px-3 py-1.5 rounded-full bg-[#121518] text-[#a9a7a1] hover:text-[#f1ede5] border border-white/10 cursor-pointer";
      }
    }
  }

  try {
    var items = await fetchBulletins(activeCat, { mode: "live" });
    if (!items || items.length === 0) {
      grid.innerHTML =
        '<div class="col-span-full p-8 text-center rounded-2xl bg-[#121518] border border-white/10 text-xs text-[#a9a7a1]">' +
        'No architectural bulletins found for this category.' +
        '</div>';
      return;
    }

    var html = "";
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      html +=
        '<article class="p-6 rounded-2xl bg-[#121518] border border-white/10 hover:border-[#c8a46a]/30 flex flex-col justify-between space-y-4 transition-all">' +
        '  <div class="space-y-2.5">' +
        '    <div class="flex items-center justify-between text-[10px] font-mono">' +
        '      <span class="px-2.5 py-0.5 rounded-full bg-[#c8a46a]/15 text-[#c8a46a] border border-[#c8a46a]/30 uppercase">' + (item.category || "Architecture") + '</span>' +
        '      <span class="text-[#a9a7a1]">' + (item.readTime || "4 min read") + '</span>' +
        '    </div>' +
        '    <h3 class="font-editorial text-lg font-normal text-[#f1ede5] leading-snug">' + (item.title || "Advisory") + '</h3>' +
        '    <p class="text-xs text-[#a9a7a1] font-light leading-relaxed line-clamp-3">' + (item.summary || "") + '</p>' +
        '  </div>' +
        '  <div class="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-[#a9a7a1]">' +
        '    <span>' + (item.author || "CRAFTIQUE Network") + '</span>' +
        '    <span class="text-[#c8a46a]">' + (item.date || "Live Feed") + '</span>' +
        '  </div>' +
        '</article>';
    }
    grid.innerHTML = html;
  } catch (err) {
    grid.innerHTML =
      '<div class="col-span-full p-8 text-center rounded-2xl bg-[#121518] border border-rose-500/30 text-xs text-rose-300">' +
      (err.message || "Unable to load architectural feed.") +
      '</div>';
  }
};

CRAFTIQUE.selectedProvider = null;

CRAFTIQUE.showRequestFeedback = function (message, type) {
  var feedbackEl = document.getElementById("request-feedback");
  if (!feedbackEl) {
    return;
  }
  if (!message) {
    feedbackEl.textContent = "";
    feedbackEl.className = "hidden";
    return;
  }
  feedbackEl.textContent = message;
  if (type === "success") {
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 block";
  } else {
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 block";
  }
};

CRAFTIQUE.openProviderModal = async function (providerId) {
  var providers = CRAFTIQUE.getProviders();
  var provider = providers.find(function (u) {
    return u && u.id === providerId;
  });

  try {
    var res = await apiClient.get("/providers/" + encodeURIComponent(providerId));
    if (res.data && res.data.data) {
      provider = res.data.data;
    }
  } catch (_) {}

  if (!provider) {
    return;
  }

  CRAFTIQUE.selectedProvider = provider;
  CRAFTIQUE.lastModalTrigger = document.activeElement;

  var nameEl = document.getElementById("modal-provider-name");
  var roleEl = document.getElementById("modal-provider-role");
  var catEl = document.getElementById("modal-provider-category");
  var descEl = document.getElementById("modal-provider-description");
  var locEl = document.getElementById("modal-provider-location");
  var idEl = document.getElementById("modal-provider-id");
  var mediaEl = document.getElementById("modal-provider-media");
  var metricsEl = document.getElementById("modal-provider-metrics");
  var specialtiesEl = document.getElementById("modal-provider-specialties");
  var badgeContainer = document.getElementById("modal-provider-badge-container");

  if (nameEl) nameEl.textContent = provider.name;
  if (roleEl) roleEl.textContent = provider.role === "builder" ? "Builder" : "Professional";
  if (catEl) catEl.textContent = provider.category || (provider.role === "builder" ? "General Construction" : "Specialist Professional");
  if (descEl) descEl.textContent = provider.description || "";
  if (locEl) locEl.textContent = (provider.location && provider.location.trim() !== "") ? provider.location : "Location not specified";
  if (idEl) idEl.textContent = provider.id || "";

  if (mediaEl) {
    var imgUrl = provider.profileImage || provider.logoUrl || provider.image || "";
    if (imgUrl) {
      mediaEl.innerHTML = '<img src="' + esc(imgUrl) + '" alt="' + esc(provider.name) + '" class="w-full h-full object-cover" />';
    } else {
      mediaEl.innerHTML = '<span id="modal-provider-initials">' + esc(CRAFTIQUE.getInitials(provider.name)) + '</span>';
    }
  }

  if (metricsEl) {
    var mParts = [];
    if (provider.rating !== undefined && provider.rating !== null && String(provider.rating).trim() !== "") {
      mParts.push("★ " + provider.rating);
    }
    if (typeof provider.completedProjects === "number" && provider.completedProjects > 0) {
      mParts.push(provider.completedProjects + " completed");
    }
    if (mParts.length > 0) {
      metricsEl.textContent = "• " + mParts.join(" • ");
      metricsEl.classList.remove("hidden");
    } else {
      metricsEl.textContent = "";
      metricsEl.classList.add("hidden");
    }
  }

  if (specialtiesEl) {
    if (Array.isArray(provider.specialties) && provider.specialties.length > 0) {
      specialtiesEl.innerHTML = provider.specialties.map(function (sp) {
        return '<span class="px-2.5 py-1 rounded-lg bg-[#121518] border border-white/10 text-[11px] text-[#c4c0b8]">' + esc(sp) + '</span>';
      }).join("");
      specialtiesEl.classList.remove("hidden");
    } else {
      specialtiesEl.innerHTML = "";
      specialtiesEl.classList.add("hidden");
    }
  }

  if (badgeContainer) {
    if (provider.verified === true) {
      if (provider.role === "builder") {
        badgeContainer.innerHTML = '<span class="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-medium rounded-full">Verified Builder</span>';
      } else {
        badgeContainer.innerHTML = '<span class="px-3 py-1 bg-[#c8a46a]/15 border border-[#c8a46a]/40 text-[#e0c08a] text-[11px] font-medium rounded-full">Verified Studio</span>';
      }
    } else {
      badgeContainer.innerHTML = '';
    }
  }

  var currentUser = CRAFTIQUE.getCurrentUser();
  var formContainer = document.getElementById("request-form-container");
  var authNotice = document.getElementById("request-auth-notice");
  var authNoticeTitle = document.getElementById("auth-notice-title");
  var authNoticeText = document.getElementById("auth-notice-text");
  var authNoticeActions = document.getElementById("auth-notice-actions");
  var reqForm = document.getElementById("request-form");

  CRAFTIQUE.showRequestFeedback("", "");

  if (currentUser && currentUser.role === "homeowner") {
    if (formContainer) formContainer.classList.remove("hidden");
    if (authNotice) authNotice.classList.add("hidden");
    if (reqForm) reqForm.reset();
  } else if (currentUser) {
    if (formContainer) formContainer.classList.add("hidden");
    if (authNotice) authNotice.classList.remove("hidden");
    if (authNoticeTitle) authNoticeTitle.textContent = "HOMEOWNER ACCESS REQUIRED";
    if (authNoticeText) {
      var roleTitle = currentUser.role === "builder" ? "Builder" : "Professional";
      authNoticeText.textContent = "Only Homeowner accounts can submit construction requests. You are currently signed in as a " + roleTitle + ".";
    }
    if (authNoticeActions) {
      authNoticeActions.innerHTML =
        '<button type="button" data-action="logout" class="btn-arch-outline rounded-full px-6 py-2.5 text-xs font-mono uppercase cursor-pointer">Switch Account</button>';
      var switchBtn = authNoticeActions.querySelector('button[data-action="logout"]');
      if (switchBtn) {
        switchBtn.addEventListener("click", CRAFTIQUE.handleLogout);
      }
    }
  } else {
    if (formContainer) formContainer.classList.add("hidden");
    if (authNotice) authNotice.classList.remove("hidden");
    if (authNoticeTitle) authNoticeTitle.textContent = "HOMEOWNER ACCESS REQUIRED";
    if (authNoticeText) {
      authNoticeText.textContent = "Please sign in with a Homeowner account to submit direct construction requests to this provider.";
    }
    if (authNoticeActions) {
      authNoticeActions.innerHTML =
        '<a href="login.html" class="btn-arch-outline rounded-full px-6 py-2.5">Login</a>' +
        '<a href="signup.html" class="btn-arch-primary rounded-full px-6 py-2.5">Register</a>';
    }
  }

  var descCounter = document.getElementById("request-desc-counter");
  if (descCounter) {
    descCounter.textContent = "0 / 15 min chars";
  }

  var modal = document.getElementById("provider-detail-modal");
  if (modal) {
    modal.classList.remove("hidden");
    document.body.classList.add("cq-modal-open");
    window.requestAnimationFrame(function () {
      modal.classList.add("cq-modal-visible");
    });
    var closeBtn = document.getElementById("btn-close-modal");
    if (closeBtn) {
      closeBtn.focus();
    }
  }
};

CRAFTIQUE.closeProviderModal = function () {
  var modal = document.getElementById("provider-detail-modal");
  if (modal) {
    modal.classList.remove("cq-modal-visible");
    window.setTimeout(function () {
      modal.classList.add("hidden");
    }, 180);
  }
  document.body.classList.remove("cq-modal-open");
  CRAFTIQUE.selectedProvider = null;
  CRAFTIQUE.showRequestFeedback("", "");
  var reqForm = document.getElementById("request-form");
  if (reqForm) {
    reqForm.reset();
  }
  if (CRAFTIQUE.lastModalTrigger && typeof CRAFTIQUE.lastModalTrigger.focus === "function") {
    CRAFTIQUE.lastModalTrigger.focus();
    CRAFTIQUE.lastModalTrigger = null;
  }
};

CRAFTIQUE.handleRequestSubmit = async function (event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  CRAFTIQUE.showRequestFeedback("", "");

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    CRAFTIQUE.showRequestFeedback("Only verified homeowner accounts can submit construction requests.", "error");
    return;
  }

  if (!CRAFTIQUE.selectedProvider) {
    CRAFTIQUE.showRequestFeedback("Please select a provider before submitting a request.", "error");
    return;
  }

  var titleInput = document.getElementById("request-title");
  var projectTypeInput = document.getElementById("request-project-type");
  var locationInput = document.getElementById("request-location");
  var budgetInput = document.getElementById("request-budget");
  var descriptionInput = document.getElementById("request-description");
  var attachmentInput = document.getElementById("request-attachment");
  var submitBtn = document.getElementById("btn-submit-request");

  var title = titleInput ? titleInput.value.trim() : "";
  var projectType = projectTypeInput ? projectTypeInput.value.trim() : "";
  var location = locationInput ? locationInput.value.trim() : "";
  var budget = budgetInput ? budgetInput.value.trim() : "";
  var description = descriptionInput ? descriptionInput.value.trim() : "";
  var attachmentFile = (attachmentInput && attachmentInput.files && attachmentInput.files[0]) ? attachmentInput.files[0] : null;

  if (!title || title.length < 4) {
    CRAFTIQUE.showRequestFeedback("Project title must be at least 4 characters.", "error");
    return;
  }
  if (!projectType) {
    CRAFTIQUE.showRequestFeedback("Please select a project type.", "error");
    return;
  }
  if (!location) {
    CRAFTIQUE.showRequestFeedback("Please enter the site location.", "error");
    return;
  }
  if (!budget) {
    CRAFTIQUE.showRequestFeedback("Please select an estimated budget range.", "error");
    return;
  }
  if (!description || description.length < 15) {
    CRAFTIQUE.showRequestFeedback("Project scope description must contain at least 15 characters.", "error");
    return;
  }

  if (attachmentFile) {
    var allowedExts = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];
    var lowerName = attachmentFile.name.toLowerCase();
    var hasValidExt = allowedExts.some(function (ext) { return lowerName.endsWith(ext); });
    if (!hasValidExt) {
      CRAFTIQUE.showRequestFeedback("Invalid file type. Allowed formats: .pdf, .png, .jpg, .jpeg, .webp.", "error");
      return;
    }
    if (attachmentFile.size > 5 * 1024 * 1024) {
      CRAFTIQUE.showRequestFeedback("Attachment size exceeds the 5MB limit.", "error");
      return;
    }
  }

  if (submitBtn) submitBtn.disabled = true;

  var createdRecord = null;
  try {
    if (currentUser.token) {
      var response;
      if (attachmentFile) {
        var formData = new FormData();
        formData.append("title", title);
        formData.append("serviceType", projectType);
        formData.append("projectType", projectType);
        formData.append("location", location);
        formData.append("budget", budget);
        formData.append("description", description);
        formData.append("providerId", CRAFTIQUE.selectedProvider.id);
        formData.append("providerName", CRAFTIQUE.selectedProvider.name);
        formData.append("providerRole", CRAFTIQUE.selectedProvider.role);
        formData.append("attachment", attachmentFile);

        response = await apiClient.post("/requests", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else {
        response = await apiClient.post("/requests", {
          title: title,
          serviceType: projectType,
          projectType: projectType,
          location: location,
          budget: budget,
          description: description,
          providerId: CRAFTIQUE.selectedProvider.id,
          providerName: CRAFTIQUE.selectedProvider.name,
          providerRole: CRAFTIQUE.selectedProvider.role
        });
      }
      if (response.data && response.data.data) {
        createdRecord = normalizeRequestRecord(response.data.data);
      }
    } else if (currentUser.isDemoFallback) {
      var randomNum = Math.floor(1000 + Math.random() * 9000);
      createdRecord = normalizeRequestRecord({
        id: "request_" + Date.now() + "_" + randomNum,
        homeownerId: currentUser.id,
        homeownerName: currentUser.name,
        providerId: CRAFTIQUE.selectedProvider.id,
        providerName: CRAFTIQUE.selectedProvider.name,
        providerRole: CRAFTIQUE.selectedProvider.role,
        title: title,
        serviceType: projectType,
        projectType: projectType,
        location: location,
        budget: budget,
        description: description,
        status: "Pending Review",
        attachments: attachmentFile ? [{ filename: attachmentFile.name, originalName: attachmentFile.name, size: attachmentFile.size }] : [],
        createdAt: new Date().toISOString()
      });
    } else {
      throw new Error("Authentication token missing. Please sign in again.");
    }
  } catch (err) {
    var normalized = normalizeApiError(err);
    var errMsg = (err.response && err.response.data && err.response.data.error) ? err.response.data.error : (err.message || normalized.message);
    CRAFTIQUE.showRequestFeedback(errMsg, "error");
    if (submitBtn) submitBtn.disabled = false;
    return;
  }

  if (createdRecord) {
    createdRecord.providerId = CRAFTIQUE.selectedProvider.id;
    createdRecord.providerName = CRAFTIQUE.selectedProvider.name;
    createdRecord.providerRole = CRAFTIQUE.selectedProvider.role;
    createdRecord.homeownerId = currentUser.id;
    createdRecord.homeownerName = currentUser.name;

    var requests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
    requests.unshift(createdRecord);
    CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, requests);
    CRAFTIQUE.requestsCache = requests;
  }

  CRAFTIQUE.showRequestFeedback("Request dispatched to " + CRAFTIQUE.selectedProvider.name + ".", "success");
  if (submitBtn) submitBtn.disabled = false;

  var reqForm = document.getElementById("request-form");
  if (reqForm) {
    reqForm.reset();
  }

  window.setTimeout(function () {
    CRAFTIQUE.closeProviderModal();
  }, 1000);
};

CRAFTIQUE.downloadAttachment = async function (requestId, filename, originalName) {
  if (!requestId || !filename) return;
  try {
    var response = await apiClient.get(
      "/requests/" + encodeURIComponent(requestId) + "/attachment/" + encodeURIComponent(filename),
      { responseType: "blob" }
    );
    var blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    var link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", originalName || filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    var normalized = normalizeApiError(err);
    CRAFTIQUE.showToast(normalized.message || "Unable to download attachment.", "error");
  }
};

CRAFTIQUE.deleteHomeownerRequest = async function (requestId) {
  if (!requestId) return;
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") return;

  try {
    if (currentUser.token && !String(requestId).startsWith("request_")) {
      await apiClient.delete("/requests/" + encodeURIComponent(requestId));
    }
    var allRequests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
    var remaining = allRequests.filter(function (r) {
      return r && String(r.id) !== String(requestId);
    });
    CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, remaining);
    CRAFTIQUE.requestsCache = remaining;
    CRAFTIQUE.renderHomeownerRequests();
    CRAFTIQUE.showToast("Service request deleted.", "success");
  } catch (err) {
    var normalized = normalizeApiError(err);
    var msg = (err.response && err.response.data && err.response.data.error) ? err.response.data.error : normalized.message;
    CRAFTIQUE.showToast(msg || "Could not delete request.", "error");
  }
};

CRAFTIQUE.initializeExplorePage = async function () {
  var directorySection = document.getElementById("provider-directory");
  if (!directorySection) {
    return;
  }

  var searchInput = document.getElementById("explore-search-input");
  var sortSelect = document.getElementById("explore-sort-select");
  var filterContainer = document.getElementById("explore-category-filters");
  var providerGrid = document.getElementById("provider-grid");
  var closeModalBtn = document.getElementById("btn-close-modal");
  var backdropClickable = document.getElementById("modal-backdrop-clickable");
  var requestForm = document.getElementById("request-form");
  var feedFilterContainer = document.getElementById("feed-category-filters");
  var refreshFeedBtn = document.getElementById("btn-refresh-feed");

  if (searchInput) {
    searchInput.addEventListener("input", function (e) {
      CRAFTIQUE.exploreState.searchTerm = e.target.value;
      CRAFTIQUE.refreshProviderDirectory();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", function (e) {
      CRAFTIQUE.exploreState.sortBy = e.target.value;
      CRAFTIQUE.refreshProviderDirectory();
    });
  }

  if (filterContainer) {
    var buttons = filterContainer.querySelectorAll("button[data-category]");
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var cat = btn.getAttribute("data-category") || "all";
          CRAFTIQUE.exploreState.category = cat;
          CRAFTIQUE.updateFilterButtonStyles(cat);
          CRAFTIQUE.refreshProviderDirectory();
        });
      })(buttons[i]);
    }
  }

  if (providerGrid) {
    providerGrid.addEventListener("click", function (e) {
      var target = e.target;
      var viewBtn = target.closest('button[data-action="view-profile"]');
      if (viewBtn) {
        var providerId = viewBtn.getAttribute("data-provider-id");
        if (providerId) {
          CRAFTIQUE.openProviderModal(providerId);
        }
      }
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", CRAFTIQUE.closeProviderModal);
  }
  var cancelModalBtn = document.getElementById("btn-cancel-modal");
  if (cancelModalBtn) {
    cancelModalBtn.addEventListener("click", CRAFTIQUE.closeProviderModal);
  }
  if (backdropClickable) {
    backdropClickable.addEventListener("click", CRAFTIQUE.closeProviderModal);
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      var modal = document.getElementById("provider-detail-modal");
      if (modal && !modal.classList.contains("hidden")) {
        CRAFTIQUE.closeProviderModal();
      }
    }
  });

  var descInput = document.getElementById("request-description");
  var descCounter = document.getElementById("request-desc-counter");
  if (descInput && descCounter) {
    descInput.addEventListener("input", function () {
      var len = (descInput.value || "").trim().length;
      descCounter.textContent = len + " / 15 min chars";
      descCounter.classList.toggle("text-emerald-400", len >= 15);
      descCounter.classList.toggle("text-[#a9a7a1]", len < 15);
    });
  }

  if (requestForm) {
    requestForm.addEventListener("submit", CRAFTIQUE.handleRequestSubmit);
  }

  if (feedFilterContainer) {
    var feedBtns = feedFilterContainer.querySelectorAll("button[data-feed-cat]");
    for (var j = 0; j < feedBtns.length; j++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var cat = btn.getAttribute("data-feed-cat") || "all";
          CRAFTIQUE.renderBulletinsFeed(cat);
        });
      })(feedBtns[j]);
    }
  }

  if (refreshFeedBtn) {
    refreshFeedBtn.addEventListener("click", function () {
      CRAFTIQUE.renderBulletinsFeed(CRAFTIQUE.exploreState.feedCategory);
    });
  }

  CRAFTIQUE.renderProviderSkeletons();
  await CRAFTIQUE.syncProvidersFromBackend();
  CRAFTIQUE.refreshProviderDirectory();
};

CRAFTIQUE.getProviderRequests = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return [];
  }
  var allRequests = (CRAFTIQUE.requestsCache && CRAFTIQUE.requestsCache.length > 0)
    ? CRAFTIQUE.requestsCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []).map(normalizeRequestRecord).filter(Boolean);

  return allRequests.filter(function (req) {
    if (!req) return false;
    if (req.providerId && req.providerId === currentUser.id) return true;
    if (!req.providerId || req.providerId === "") return true;
    if (req.providerRole && req.providerRole === currentUser.role) return true;
    return false;
  });
};

CRAFTIQUE.updateRequestStatus = async function (requestId, newStatus) {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return;
  }

  var actionKey = "status:" + requestId;
  if (CRAFTIQUE._pendingRequestActions.has(actionKey)) return;
  CRAFTIQUE._pendingRequestActions.add(actionKey);

  try {
    var allRequests = (CRAFTIQUE.requestsCache && CRAFTIQUE.requestsCache.length > 0)
      ? CRAFTIQUE.requestsCache.slice()
      : CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []).map(normalizeRequestRecord).filter(Boolean);

    var targetIndex = allRequests.findIndex(function (r) {
      return r && String(r.id) === String(requestId);
    });

    if (targetIndex === -1) {
      return;
    }

    var targetRequest = allRequests[targetIndex];
    var backendStatus = normalizeStatusToBackend(newStatus);

    if (currentUser.token && !String(requestId).startsWith("request_")) {
      try {
        await apiClient.put("/requests/" + encodeURIComponent(requestId) + "/status", {
          status: backendStatus
        });
      } catch (err) {
        var normalized = normalizeApiError(err);
        var msg = (err.response && err.response.data && err.response.data.error) ? err.response.data.error : normalized.message;
        CRAFTIQUE.showToast(msg || "Unable to update request status.", "error");
        return;
      }
    }

    targetRequest.status = normalizeStatusToUi(backendStatus);
    targetRequest.backendStatus = backendStatus;
    targetRequest.providerId = targetRequest.providerId || currentUser.id;
    targetRequest.providerName = currentUser.name;
    targetRequest.providerRole = currentUser.role;
    targetRequest.updatedAt = new Date().toISOString();

    allRequests[targetIndex] = targetRequest;
    CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, allRequests);
    CRAFTIQUE.requestsCache = allRequests;

    if (currentUser.role === "builder") {
      CRAFTIQUE.renderBuilderRequestPipeline();
    } else if (currentUser.role === "professional") {
      CRAFTIQUE.renderProfessionalRequestPipeline();
    }
    if (typeof CRAFTIQUE.renderProviderQuotes === "function") {
      CRAFTIQUE.renderProviderQuotes();
    }
  } finally {
    CRAFTIQUE._pendingRequestActions.delete(actionKey);
  }
};

function renderAttachmentButtonsHtml(req) {
  if (!req.attachments || !Array.isArray(req.attachments) || req.attachments.length === 0) {
    return "";
  }
  var att = req.attachments[0];
  return (
    '<button type="button" data-action="download-attachment" data-request-id="' + esc(req.id) + '" data-filename="' + esc(att.filename) + '" data-originalname="' + esc(att.originalName || att.filename) + '" class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#20252b] hover:bg-[#282e36] border border-[#c8a46a]/40 text-[#c8a46a] text-[9px] font-mono uppercase cursor-pointer">' +
    '<span>📎 ' + esc(att.originalName || "Blueprint") + '</span>' +
    '</button>'
  );
}

CRAFTIQUE.renderBuilderRequestPipeline = function () {
  var tbody = document.getElementById("builder-requests-tbody");
  var emptyState = document.getElementById("builder-requests-empty");
  var table = document.getElementById("builder-requests-table");
  var countTitle = document.getElementById("builder-request-count-title");
  var statNew = document.getElementById("stat-builder-new-requests");
  var statReview = document.getElementById("stat-builder-review-requests");

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "builder") {
    return;
  }

  var myRequests = CRAFTIQUE.getProviderRequests();
  var allQuotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);

  var sortedRequests = myRequests.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  var pendingCount = 0;
  var acceptedCount = 0;

  for (var i = 0; i < myRequests.length; i++) {
    if (myRequests[i].status === "pending") {
      pendingCount++;
    } else if (myRequests[i].status === "accepted") {
      acceptedCount++;
    }
  }

  if (statNew) {
    statNew.textContent = pendingCount < 10 ? "0" + pendingCount : String(pendingCount);
  }
  if (statReview) {
    statReview.textContent = acceptedCount < 10 ? "0" + acceptedCount : String(acceptedCount);
  }
  if (countTitle) {
    countTitle.textContent = "Incoming Requests (" + myRequests.length + ")";
  }

  if (typeof CRAFTIQUE.renderProviderProjects === "function") {
    CRAFTIQUE.renderProviderProjects();
  }

  if (!tbody) {
    return;
  }

  if (sortedRequests.length === 0) {
    tbody.innerHTML = "";
    if (table) table.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (table) table.classList.remove("hidden");
  if (emptyState) emptyState.classList.add("hidden");

  var html = "";
  for (var j = 0; j < sortedRequests.length; j++) {
    var req = sortedRequests[j];
    var statusHtml = "";
    if (req.status === "pending") {
      statusHtml =
        '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
        '  <span class="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-mono uppercase">Pending</span>' +
        '  <button type="button" data-action="accept-request" data-request-id="' + req.id + '" class="px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer">Accept</button>' +
        '  <button type="button" data-action="decline-request" data-request-id="' + req.id + '" class="px-3 py-1 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer">Decline</button>' +
        '</div>';
    } else if (req.status === "accepted") {
      var hasQuote = allQuotes.some(function (q) {
        return q && String(q.requestId) === String(req.id) && q.providerId === currentUser.id && q.status !== "withdrawn";
      });
      if (hasQuote) {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase">Scope Approved</span>' +
          '  <span class="px-2.5 py-0.5 rounded-full bg-white/5 text-[#c8a46a] border border-[#c8a46a]/30 text-[10px] font-mono uppercase">Quote Sent</span>' +
          '</div>';
      } else {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase">Accepted</span>' +
          '  <button type="button" data-action="open-quote-modal" data-request-id="' + req.id + '" class="btn-arch-primary rounded-full px-3 py-1 text-[10px] font-mono uppercase tracking-wider cursor-pointer">Create Quote</button>' +
          '</div>';
      }
    } else if (req.status === "declined") {
      statusHtml = '<span class="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-mono uppercase">Declined</span>';
    } else {
      statusHtml = '<span class="px-2.5 py-1 rounded-full bg-white/5 text-[#a9a7a1] border border-white/10 text-[10px] font-mono uppercase">' + (req.status || "Pending") + '</span>';
    }

    html +=
      '<tr class="hover:bg-white/[0.02] transition-colors">' +
      '  <td class="py-3.5 px-4">' +
      '    <span class="font-medium text-[#f1ede5] block">' + esc(req.title || "Untitled Project") + '</span>' +
      '    <span class="text-[10px] text-[#a9a7a1]/60 font-mono block">' + esc(req.id || "REQ") + '</span>' +
      renderAttachmentButtonsHtml(req) +
      '  </td>' +
      '  <td class="py-3.5 px-4 text-[#f1ede5] font-normal">' + esc(req.homeownerName || "Homeowner") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(req.projectType || req.serviceType || "General") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(req.location || "Site Location") + '</td>' +
      '  <td class="py-3.5 px-4 font-mono text-[#c8a46a]">' + esc(req.budget || "N/A") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(CRAFTIQUE.formatDate(req.createdAt)) + '</td>' +
      '  <td class="py-3.5 px-4 text-right">' + statusHtml + '</td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
};

CRAFTIQUE.renderProfessionalRequestPipeline = function () {
  var tbody = document.getElementById("pro-requests-tbody");
  var emptyState = document.getElementById("pro-requests-empty");
  var table = document.getElementById("pro-requests-table");
  var countTitle = document.getElementById("pro-request-count-title");
  var statNewOpps = document.getElementById("stat-pro-new-opps");
  var statPending = document.getElementById("stat-pro-pending-requests");

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "professional") {
    return;
  }

  var myRequests = CRAFTIQUE.getProviderRequests();
  var allQuotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);

  var sortedRequests = myRequests.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  var pendingCount = 0;
  var acceptedCount = 0;

  for (var i = 0; i < myRequests.length; i++) {
    if (myRequests[i].status === "pending") {
      pendingCount++;
    } else if (myRequests[i].status === "accepted") {
      acceptedCount++;
    }
  }

  if (statNewOpps) {
    statNewOpps.textContent = pendingCount < 10 ? "0" + pendingCount : String(pendingCount);
  }
  if (statPending) {
    statPending.textContent = acceptedCount < 10 ? "0" + acceptedCount : String(acceptedCount);
  }
  if (countTitle) {
    countTitle.textContent = "My Requests Pipeline (" + myRequests.length + ")";
  }

  if (typeof CRAFTIQUE.renderProviderProjects === "function") {
    CRAFTIQUE.renderProviderProjects();
  }

  if (!tbody) {
    return;
  }

  if (sortedRequests.length === 0) {
    tbody.innerHTML = "";
    if (table) table.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (table) table.classList.remove("hidden");
  if (emptyState) emptyState.classList.add("hidden");

  var html = "";
  for (var j = 0; j < sortedRequests.length; j++) {
    var req = sortedRequests[j];
    var statusHtml = "";
    if (req.status === "pending") {
      statusHtml =
        '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
        '  <span class="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-mono uppercase">Pending</span>' +
        '  <button type="button" data-action="accept-request" data-request-id="' + req.id + '" class="px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer">Accept</button>' +
        '  <button type="button" data-action="decline-request" data-request-id="' + req.id + '" class="px-3 py-1 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer">Decline</button>' +
        '</div>';
    } else if (req.status === "accepted") {
      var hasQuote = allQuotes.some(function (q) {
        return q && String(q.requestId) === String(req.id) && q.providerId === currentUser.id && q.status !== "withdrawn";
      });
      if (hasQuote) {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase">Scope Approved</span>' +
          '  <span class="px-2.5 py-0.5 rounded-full bg-white/5 text-[#c8a46a] border border-[#c8a46a]/30 text-[10px] font-mono uppercase">Quote Sent</span>' +
          '</div>';
      } else {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase">Accepted</span>' +
          '  <button type="button" data-action="open-quote-modal" data-request-id="' + req.id + '" class="btn-arch-primary rounded-full px-3 py-1 text-[10px] font-mono uppercase tracking-wider cursor-pointer">Create Quote</button>' +
          '</div>';
      }
    } else if (req.status === "declined") {
      statusHtml = '<span class="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-mono uppercase">Declined</span>';
    } else {
      statusHtml = '<span class="px-2.5 py-1 rounded-full bg-white/5 text-[#a9a7a1] border border-white/10 text-[10px] font-mono uppercase">' + (req.status || "Pending") + '</span>';
    }

    html +=
      '<tr class="hover:bg-white/[0.02] transition-colors">' +
      '  <td class="py-3.5 px-4">' +
      '    <span class="font-medium text-[#f1ede5] block">' + esc(req.title || "Untitled Specification") + '</span>' +
      '    <span class="text-[10px] text-[#a9a7a1]/60 font-mono block">' + esc(req.id || "REQ") + '</span>' +
      renderAttachmentButtonsHtml(req) +
      '  </td>' +
      '  <td class="py-3.5 px-4 text-[#f1ede5] font-normal">' + esc(req.homeownerName || "Homeowner") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(req.projectType || req.serviceType || "Specialist") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(req.location || "Site Location") + '</td>' +
      '  <td class="py-3.5 px-4 font-mono text-[#c8a46a]">' + esc(req.budget || "N/A") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(CRAFTIQUE.formatDate(req.createdAt)) + '</td>' +
      '  <td class="py-3.5 px-4 text-right">' + statusHtml + '</td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
};

CRAFTIQUE.initializeProviderPipelines = async function () {
  var builderPipeline = document.getElementById("request-pipeline");
  var proPipeline = document.getElementById("my-requests-pipeline");

  if (!builderPipeline && !proPipeline) return;

  await CRAFTIQUE.syncRequestsFromBackend();

  function handlePipelineClick(e) {
    var target = e.target;
    var acceptBtn = target.closest('button[data-action="accept-request"]');
    var declineBtn = target.closest('button[data-action="decline-request"]');
    var quoteBtn = target.closest('button[data-action="open-quote-modal"]');
    var downloadBtn = target.closest('button[data-action="download-attachment"]');

    if (acceptBtn) {
      var reqId = acceptBtn.getAttribute("data-request-id");
      if (reqId) CRAFTIQUE.updateRequestStatus(reqId, "accepted");
    } else if (declineBtn) {
      var reqId2 = declineBtn.getAttribute("data-request-id");
      if (reqId2) CRAFTIQUE.updateRequestStatus(reqId2, "declined");
    } else if (quoteBtn) {
      var reqId3 = quoteBtn.getAttribute("data-request-id");
      if (reqId3 && typeof CRAFTIQUE.openQuoteModal === "function") CRAFTIQUE.openQuoteModal(reqId3);
    } else if (downloadBtn) {
      var dReqId = downloadBtn.getAttribute("data-request-id");
      var dFile = downloadBtn.getAttribute("data-filename");
      var dOrig = downloadBtn.getAttribute("data-originalname");
      CRAFTIQUE.downloadAttachment(dReqId, dFile, dOrig);
    }
  }

  if (builderPipeline) {
    builderPipeline.addEventListener("click", handlePipelineClick);
    CRAFTIQUE.renderBuilderRequestPipeline();
  }

  if (proPipeline) {
    proPipeline.addEventListener("click", handlePipelineClick);
    CRAFTIQUE.renderProfessionalRequestPipeline();
  }
};

CRAFTIQUE.getHomeownerRequests = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return [];
  }
  var allRequests = (CRAFTIQUE.requestsCache && CRAFTIQUE.requestsCache.length > 0)
    ? CRAFTIQUE.requestsCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []).map(normalizeRequestRecord).filter(Boolean);

  return allRequests.filter(function (req) {
    if (!req) return false;
    if (req.homeownerId === currentUser.id || req.createdBy === currentUser.id) return true;
    if (!req.homeownerId && !req.createdBy) return true;
    return false;
  });
};

CRAFTIQUE.renderHomeownerRequests = function () {
  var tbody = document.getElementById("homeowner-requests-tbody");
  var emptyState = document.getElementById("homeowner-requests-empty");
  var table = document.getElementById("homeowner-requests-table");
  var countTitle = document.getElementById("homeowner-request-count-title");
  var statSent = document.getElementById("stat-homeowner-sent-requests");
  var statPending = document.getElementById("stat-homeowner-pending-responses");

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return;
  }

  var myRequests = CRAFTIQUE.getHomeownerRequests();

  var sortedRequests = myRequests.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  var pendingCount = 0;
  for (var i = 0; i < myRequests.length; i++) {
    if (myRequests[i].status === "pending") {
      pendingCount++;
    }
  }

  if (statSent) {
    statSent.textContent = myRequests.length < 10 ? "0" + myRequests.length : String(myRequests.length);
  }
  if (statPending) {
    statPending.textContent = pendingCount < 10 ? "0" + pendingCount : String(pendingCount);
  }
  if (countTitle) {
    countTitle.textContent = "Recent Requests (" + myRequests.length + ")";
  }

  if (typeof CRAFTIQUE.renderHomeownerProjects === "function") {
    CRAFTIQUE.renderHomeownerProjects();
  }

  if (!tbody) {
    return;
  }

  if (sortedRequests.length === 0) {
    tbody.innerHTML = "";
    if (table) table.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (table) table.classList.remove("hidden");
  if (emptyState) emptyState.classList.add("hidden");

  var html = "";
  for (var j = 0; j < sortedRequests.length; j++) {
    var req = sortedRequests[j];
    var statusBadge = "";
    var insightText = "";

    if (req.status === "pending") {
      statusBadge = '<span class="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-mono uppercase">Pending Review</span>';
      insightText = '<span class="block text-[9px] font-mono text-amber-400/80 uppercase tracking-wider mt-1">WAITING FOR PROVIDER RESPONSE</span>';
    } else if (req.status === "accepted") {
      statusBadge = '<span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono uppercase">Scope Approved</span>';
      insightText = '<span class="block text-[9px] font-mono text-emerald-400/80 uppercase tracking-wider mt-1">ACCEPTED BY PROVIDER</span>';
    } else if (req.status === "declined") {
      statusBadge = '<span class="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-mono uppercase">Declined</span>';
      insightText = '<span class="block text-[9px] font-mono text-rose-400/80 uppercase tracking-wider mt-1">REQUEST DECLINED</span>';
    } else {
      statusBadge = '<span class="px-2.5 py-1 rounded-full bg-white/5 text-[#a9a7a1] border border-white/10 text-[10px] font-mono uppercase">' + (req.backendStatus || req.status || "Pending") + '</span>';
      insightText = '<span class="block text-[9px] font-mono text-[#a9a7a1] uppercase tracking-wider mt-1">STATUS UPDATED</span>';
    }

    var providerRoleLabel = req.providerRole ? (req.providerRole.charAt(0).toUpperCase() + req.providerRole.slice(1)) : "Provider";
    var isOwner = !req.createdBy || req.createdBy === currentUser.id || req.homeownerId === currentUser.id;
    var deleteBtnHtml = isOwner
      ? '<button type="button" data-action="delete-request" data-request-id="' + req.id + '" class="ml-2 px-2 py-0.5 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[9px] font-mono uppercase cursor-pointer">Delete</button>'
      : '';

    html +=
      '<tr class="hover:bg-white/[0.02] transition-colors">' +
      '  <td class="py-3.5 px-4">' +
      '    <span class="font-medium text-[#f1ede5] block">' + esc(req.title || "Untitled Project") + '</span>' +
      '    <span class="text-[10px] text-[#a9a7a1]/60 font-mono block">' + esc(req.id || "REQ") + '</span>' +
      renderAttachmentButtonsHtml(req) +
      '  </td>' +
      '  <td class="py-3.5 px-4">' +
      '    <span class="font-normal text-[#f1ede5] block">' + esc(req.providerName || "Verified Network Provider") + '</span>' +
      '    <span class="text-[10px] text-[#c8a46a] uppercase font-mono">' + esc(providerRoleLabel) + '</span>' +
      '  </td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(req.projectType || req.serviceType || "General") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(req.location || "Site Location") + '</td>' +
      '  <td class="py-3.5 px-4 font-mono text-[#c8a46a]">' + esc(req.budget || "N/A") + '</td>' +
      '  <td class="py-3.5 px-4 text-[#a9a7a1]">' + esc(CRAFTIQUE.formatDate(req.createdAt)) + '</td>' +
      '  <td class="py-3.5 px-4 text-right">' +
      '    <div class="flex items-center justify-end gap-1">' + statusBadge + deleteBtnHtml + '</div>' +
      '    ' + insightText +
      '  </td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
};

CRAFTIQUE.initializeHomeownerRequests = async function () {
  var recentSection = document.getElementById("recent-requests");
  if (!recentSection) return;

  await CRAFTIQUE.syncRequestsFromBackend();
  CRAFTIQUE.renderHomeownerRequests();

  recentSection.addEventListener("click", function (e) {
    var target = e.target;
    var deleteBtn = target.closest('button[data-action="delete-request"]');
    var downloadBtn = target.closest('button[data-action="download-attachment"]');
    if (deleteBtn) {
      var reqId = deleteBtn.getAttribute("data-request-id");
      if (reqId) CRAFTIQUE.deleteHomeownerRequest(reqId);
    } else if (downloadBtn) {
      var dReqId = downloadBtn.getAttribute("data-request-id");
      var dFile = downloadBtn.getAttribute("data-filename");
      var dOrig = downloadBtn.getAttribute("data-originalname");
      CRAFTIQUE.downloadAttachment(dReqId, dFile, dOrig);
    }
  });
};

export var exploreState = CRAFTIQUE.exploreState;
export var getProviders = CRAFTIQUE.getProviders;
export var renderProviders = CRAFTIQUE.renderProviders;
export var refreshProviderDirectory = CRAFTIQUE.refreshProviderDirectory;
export var selectedProvider = CRAFTIQUE.selectedProvider;
export var showRequestFeedback = CRAFTIQUE.showRequestFeedback;
export var openProviderModal = CRAFTIQUE.openProviderModal;
export var closeProviderModal = CRAFTIQUE.closeProviderModal;
export var handleRequestSubmit = CRAFTIQUE.handleRequestSubmit;
export var initializeExplorePage = CRAFTIQUE.initializeExplorePage;
export var getProviderRequests = CRAFTIQUE.getProviderRequests;
export var updateRequestStatus = CRAFTIQUE.updateRequestStatus;
export var renderBuilderRequestPipeline = CRAFTIQUE.renderBuilderRequestPipeline;
export var renderProfessionalRequestPipeline = CRAFTIQUE.renderProfessionalRequestPipeline;
export var initializeProviderPipelines = CRAFTIQUE.initializeProviderPipelines;
export var getHomeownerRequests = CRAFTIQUE.getHomeownerRequests;
export var renderHomeownerRequests = CRAFTIQUE.renderHomeownerRequests;
export var initializeHomeownerRequests = CRAFTIQUE.initializeHomeownerRequests;
export var syncRequestsFromBackend = CRAFTIQUE.syncRequestsFromBackend;
export var syncProvidersFromBackend = CRAFTIQUE.syncProvidersFromBackend;

export default CRAFTIQUE;
