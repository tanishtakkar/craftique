import { setAuthToken } from "../src/services/apiClient.js";
import { fetchUserProfile, updateUserProfile } from "../src/services/authService.js";
import { INITIAL_PROVIDERS } from "../src/data/mockData.js";

var CRAFTIQUE = window.CRAFTIQUE = window.CRAFTIQUE || {};

CRAFTIQUE.keys = {
  USERS: "craftique_users",
  REQUESTS: "craftique_requests",
  QUOTES: "craftique_quotes",
  PROJECTS: "craftique_projects",
  CURRENT_USER: "craftique_current_user"
};

CRAFTIQUE.getData = function (key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
};

CRAFTIQUE.setData = function (key, value) {
  try {
    var serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
  } catch (error) {
  }
};

CRAFTIQUE.removeData = function (key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
  }
};

CRAFTIQUE.clearApplicationData = function () {
  CRAFTIQUE.removeData(CRAFTIQUE.keys.USERS);
  CRAFTIQUE.removeData(CRAFTIQUE.keys.REQUESTS);
  CRAFTIQUE.removeData(CRAFTIQUE.keys.QUOTES);
  CRAFTIQUE.removeData(CRAFTIQUE.keys.PROJECTS);
};

CRAFTIQUE.getCurrentUser = function () {
  try {
    var raw = sessionStorage.getItem(CRAFTIQUE.keys.CURRENT_USER) || localStorage.getItem(CRAFTIQUE.keys.CURRENT_USER);
    if (raw === null || raw === undefined) {
      return null;
    }
    var user = JSON.parse(raw);
    if (user && user.token) {
      setAuthToken(user.token);
    }
    return user;
  } catch (error) {
    return null;
  }
};

CRAFTIQUE.purgeCompetitorProviderCache = function () {
  try {
    CRAFTIQUE.providersCache = [];
    var existingUsers = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
    var filtered = existingUsers.filter(function (u) {
      return u && u.role !== "builder" && u.role !== "professional";
    });
    CRAFTIQUE.setData(CRAFTIQUE.keys.USERS, filtered);
  } catch (error) {
  }
};

CRAFTIQUE.setCurrentUser = function (user, rememberDevice) {
  try {
    var serialized = JSON.stringify(user);
    sessionStorage.setItem(CRAFTIQUE.keys.CURRENT_USER, serialized);
    if (rememberDevice) {
      localStorage.setItem(CRAFTIQUE.keys.CURRENT_USER, serialized);
    } else {
      localStorage.removeItem(CRAFTIQUE.keys.CURRENT_USER);
    }
    setAuthToken(user && user.token ? user.token : null);
    if (user && (user.role === "builder" || user.role === "professional")) {
      CRAFTIQUE.purgeCompetitorProviderCache();
    }
  } catch (error) {
  }
};

CRAFTIQUE.clearCurrentUser = function () {
  try {
    sessionStorage.removeItem(CRAFTIQUE.keys.CURRENT_USER);
    localStorage.removeItem(CRAFTIQUE.keys.CURRENT_USER);
    localStorage.removeItem(CRAFTIQUE.keys.REQUESTS);
    localStorage.removeItem(CRAFTIQUE.keys.QUOTES);
    localStorage.removeItem(CRAFTIQUE.keys.PROJECTS);
    CRAFTIQUE.requestsCache = [];
    CRAFTIQUE.quotesCache = [];
    CRAFTIQUE.projectsCache = [];
    setAuthToken(null);
  } catch (error) {
  }
};

CRAFTIQUE.escapeHtml = function (value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

CRAFTIQUE.initializeStorage = function () {
  if (localStorage.getItem(CRAFTIQUE.keys.USERS) === null) {
    CRAFTIQUE.setData(CRAFTIQUE.keys.USERS, []);
  }

  if (localStorage.getItem(CRAFTIQUE.keys.REQUESTS) === null) {
    CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, []);
  }

  if (localStorage.getItem(CRAFTIQUE.keys.QUOTES) === null) {
    CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, []);
  }

  if (localStorage.getItem(CRAFTIQUE.keys.PROJECTS) === null) {
    CRAFTIQUE.setData(CRAFTIQUE.keys.PROJECTS, []);
  }
};

CRAFTIQUE.seedProviders = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (currentUser && (currentUser.role === "builder" || currentUser.role === "professional")) {
    CRAFTIQUE.purgeCompetitorProviderCache();
    return;
  }

  var seedDate = "2026-08-21T00:00:00.000Z";

  var demoProviders = INITIAL_PROVIDERS.map(function (p) {
    return {
      id: p.id,
      name: p.name,
      email: p.contactEmail || (p.id + "@craftique.local"),
      password: "Password@123",
      role: p.role,
      category: p.category,
      description: p.description,
      location: p.location,
      verified: p.verified !== false,
      rating: p.rating || "4.9",
      completedProjects: p.completedProjects || 30,
      specialties: p.specialties || [],
      experienceYears: p.experienceYears || 10,
      createdAt: seedDate
    };
  });

  var existingUsers = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
  var hasNewProviders = false;

  for (var i = 0; i < demoProviders.length; i++) {
    var provider = demoProviders[i];
    var exists = existingUsers.some(function (user) {
      return user.id === provider.id;
    });

    if (!exists) {
      existingUsers.push(provider);
      hasNewProviders = true;
    }
  }

  if (hasNewProviders) {
    CRAFTIQUE.setData(CRAFTIQUE.keys.USERS, existingUsers);
  }
};

CRAFTIQUE.initializeStorage();
CRAFTIQUE.seedProviders();
CRAFTIQUE.getCurrentUser();

CRAFTIQUE.getInitials = function (name) {
  if (!name || typeof name !== "string") {
    return "CQ";
  }
  var parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

CRAFTIQUE.personalizePortal = function (user) {
  if (!user) {
    return;
  }

  var nameElements = document.querySelectorAll("[data-user-name]");
  for (var i = 0; i < nameElements.length; i++) {
    nameElements[i].textContent = user.name;
  }

  var welcomeElements = document.querySelectorAll("[data-welcome-name]");
  for (var j = 0; j < welcomeElements.length; j++) {
    welcomeElements[j].textContent = user.name + ".";
  }

  var initials = CRAFTIQUE.getInitials(user.name);
  var initialsElements = document.querySelectorAll("[data-user-initials]");
  for (var k = 0; k < initialsElements.length; k++) {
    initialsElements[k].textContent = initials;
  }

  if (user.category) {
    var catElements = document.querySelectorAll("[data-user-category]");
    for (var l = 0; l < catElements.length; l++) {
      catElements[l].textContent = user.category;
    }
  }
};

CRAFTIQUE.updateFilterButtonStyles = function (selectedCat) {
  var container = document.getElementById("explore-category-filters");
  if (!container) return;
  var buttons = container.querySelectorAll("button[data-category]");
  for (var i = 0; i < buttons.length; i++) {
    var btn = buttons[i];
    var btnCat = btn.getAttribute("data-category");
    if (btnCat === selectedCat) {
      btn.className = "px-4 py-1.5 bg-[#c8a46a] text-[#121518] font-bold rounded-full whitespace-nowrap transition-colors shadow-sm cursor-pointer";
    } else {
      btn.className = "px-4 py-1.5 bg-[#121518] text-[#a9a7a1] hover:text-[#f1ede5] border border-white/10 hover:border-[#c8a46a]/40 rounded-full whitespace-nowrap transition-colors cursor-pointer";
    }
  }
};

CRAFTIQUE.showToast = function (message, type) {
  if (!message || typeof document === "undefined") return;
  var existing = document.getElementById("craftique-global-toast");
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }

  var toast = document.createElement("div");
  toast.id = "craftique-global-toast";
  var isSuccess = type === "success";
  var isWarning = type === "warning";
  var borderColor = isSuccess ? "border-emerald-500/40 text-emerald-300" : (isWarning ? "border-amber-500/40 text-amber-300" : "border-rose-500/40 text-rose-300");
  toast.className = "fixed bottom-6 right-6 z-[100] max-w-md px-5 py-3.5 rounded-2xl bg-[#171b20]/95 backdrop-blur-md border " + borderColor + " shadow-2xl text-xs font-mono flex items-center gap-3 transition-all";
  toast.innerHTML =
    '<span class="w-2 h-2 rounded-full ' + (isSuccess ? 'bg-emerald-400' : (isWarning ? 'bg-amber-400' : 'bg-rose-400')) + '"></span>' +
    '<span class="flex-1 font-sans text-[#f1ede5]">' + CRAFTIQUE.escapeHtml(message) + '</span>';

  document.body.appendChild(toast);
  window.setTimeout(function () {
    if (toast && toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  }, 4000);
};

CRAFTIQUE.formatDate = function (isoString) {
  if (!isoString) return "Recent";
  if (typeof isoString === "string" && /^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(isoString.trim())) {
    return isoString.trim();
  }
  try {
    var date = new Date(isoString);
    if (isNaN(date.getTime())) return String(isoString);
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var day = date.getDate();
    var month = months[date.getMonth()];
    var year = date.getFullYear();
    return day + " " + month + " " + year;
  } catch (e) {
    return "Recent";
  }
};

CRAFTIQUE.buildWorkspaceEvents = function () {
  var events = [];
  var requests = Array.isArray(CRAFTIQUE.requestsCache) ? CRAFTIQUE.requestsCache : [];
  var quotes = Array.isArray(CRAFTIQUE.quotesCache) ? CRAFTIQUE.quotesCache : [];
  var projects = Array.isArray(CRAFTIQUE.projectsCache) ? CRAFTIQUE.projectsCache : [];

  requests.forEach(function (r) {
    if (!r) return;
    events.push({
      title: "Request: " + (r.title || "Untitled Request") + " (" + (r.status || "Pending Review") + ")",
      time: r.updatedAt || r.createdAt || "",
      tone: "gold"
    });
  });

  quotes.forEach(function (q) {
    if (!q) return;
    var amt = q.amount ? " (₹" + Number(q.amount).toLocaleString("en-IN") + ")" : "";
    events.push({
      title: "Quotation " + (q.status || "sent") + ": " + (q.title || "Project Quote") + amt,
      time: q.updatedAt || q.createdAt || "",
      tone: q.status === "accepted" ? "emerald" : "neutral"
    });
  });

  projects.forEach(function (p) {
    if (!p) return;
    events.push({
      title: "Project " + (p.title || "Active Project") + " — Stage: " + (p.stage || "Inception"),
      time: p.updatedAt || p.createdAt || "",
      tone: p.stage === "Handover" ? "emerald" : "gold"
    });
  });

  events.sort(function (a, b) {
    return new Date(b.time || 0).getTime() - new Date(a.time || 0).getTime();
  });

  return events.slice(0, 6);
};

CRAFTIQUE.renderWorkspaceInsights = function () {
  var events = CRAFTIQUE.buildWorkspaceEvents();

  var dot = document.getElementById("notifications-dot");
  if (dot) {
    dot.classList.toggle("hidden", events.length === 0);
  }

  var timelineIds = ["builder-activity-timeline-list", "pro-activity-timeline-list"];
  timelineIds.forEach(function (id) {
    var container = document.getElementById(id);
    if (!container) return;
    if (events.length === 0) {
      container.innerHTML = '<p class="text-[#a9a7a1] text-xs py-2">No recorded workspace activity yet.</p>';
      return;
    }
    var itemsHtml = events.map(function (ev) {
      var dotColor = ev.tone === "emerald" ? "bg-emerald-400" : (ev.tone === "gold" ? "bg-[#c8a46a]" : "bg-[#f1ede5]");
      return (
        '<div class="relative space-y-0.5">' +
        '<span class="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full ' + dotColor + ' border-2 border-[#171b20]"></span>' +
        '<p class="font-medium text-[#f1ede5] leading-snug">' + CRAFTIQUE.escapeHtml(ev.title) + "</p>" +
        '<span class="text-[10px] text-[#a9a7a1] font-mono block">' + CRAFTIQUE.escapeHtml(CRAFTIQUE.formatDate(ev.time)) + "</span>" +
        "</div>"
      );
    }).join("");
    container.innerHTML = '<div class="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-white/10 text-xs">' + itemsHtml + "</div>";
  });

  var priorityTargets = [
    { id: "builder-priority-grid", anchor: "#request-pipeline", empty: "No pending inquiries requiring immediate review." },
    { id: "pro-priority-grid", anchor: "#my-requests-pipeline", empty: "No pending client opportunities right now." }
  ];
  var requests = Array.isArray(CRAFTIQUE.requestsCache) ? CRAFTIQUE.requestsCache : [];
  var pendingReqs = requests.filter(function (r) {
    var st = (r && r.status ? String(r.status).toLowerCase() : "");
    return st === "pending review" || st === "under evaluation" || st === "pending";
  }).slice(0, 2);

  priorityTargets.forEach(function (target) {
    var grid = document.getElementById(target.id);
    if (!grid) return;
    if (pendingReqs.length === 0) {
      grid.innerHTML = '<div class="sm:col-span-2 p-6 rounded-2xl bg-[#121518] border border-white/10 text-center text-xs text-[#a9a7a1]">' + target.empty + "</div>";
      return;
    }
    grid.innerHTML = pendingReqs.map(function (req) {
      var budgetStr = req.budget ? (String(req.budget).indexOf("₹") === 0 ? req.budget : "₹" + req.budget) : "Budget on request";
      return (
        '<div class="p-4 rounded-2xl bg-[#171b20] border border-white/10 space-y-3">' +
        '<div class="flex items-center justify-between">' +
        '<span class="px-2 py-0.5 rounded-full bg-[#c8a46a]/15 text-[#c8a46a] border border-[#c8a46a]/30 text-[9px] font-mono font-bold uppercase">' +
        CRAFTIQUE.escapeHtml(req.status || "Pending Review") +
        "</span>" +
        '<span class="text-[10px] font-mono text-[#a9a7a1]">' + CRAFTIQUE.escapeHtml(CRAFTIQUE.formatDate(req.createdAt)) + "</span>" +
        "</div>" +
        "<div>" +
        '<h5 class="font-editorial text-lg font-normal text-[#f1ede5]">' + CRAFTIQUE.escapeHtml(req.title || "Untitled Request") + "</h5>" +
        '<p class="text-xs text-[#a9a7a1] font-light">Client: ' + CRAFTIQUE.escapeHtml(req.homeownerName || req.creatorName || "Homeowner") + " • " + CRAFTIQUE.escapeHtml(req.location || "Chandigarh") + "</p>" +
        '<p class="text-xs text-[#c8a46a] font-mono mt-1 font-semibold">' + CRAFTIQUE.escapeHtml(budgetStr) + "</p>" +
        "</div>" +
        '<div class="pt-2 border-t border-white/10 flex items-center justify-between">' +
        '<span class="text-[10px] text-[#a9a7a1] font-mono">' + CRAFTIQUE.escapeHtml(req.serviceType || req.projectType || "Construction") + "</span>" +
        '<a href="' + target.anchor + '" class="text-xs font-mono text-[#c8a46a] hover:text-[#e0c08a] uppercase">Review →</a>' +
        "</div>" +
        "</div>"
      );
    }).join("");
  });
};

CRAFTIQUE.openProfileModal = async function () {
  var user = CRAFTIQUE.getCurrentUser();
  if (!user) return;

  var existing = document.getElementById("craftique-profile-modal");
  if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

  var isProvider = user.role === "builder" || user.role === "professional";
  var modal = document.createElement("div");
  modal.id = "craftique-profile-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "profile-modal-title");
  modal.className = "fixed inset-0 bg-[#0f1216]/85 backdrop-blur-md z-50 flex items-center justify-center p-4";
  modal.innerHTML =
    '<div class="bg-[#1c2128] max-w-md w-full p-6 sm:p-8 space-y-5 border border-[#c8a46a]/40 shadow-2xl rounded-3xl text-[#f1ede5]">' +
    '<div class="flex items-center justify-between pb-3 border-b border-white/10">' +
    '<div><span class="text-[10px] font-mono font-bold text-[#c8a46a] uppercase tracking-widest">ACCOUNT SETTINGS</span>' +
    '<h3 id="profile-modal-title" class="font-editorial text-2xl font-normal text-[#f1ede5] mt-0.5">Profile & Workspace</h3></div>' +
    '<button type="button" id="btn-close-profile-modal" aria-label="Close profile dialog" class="w-8 h-8 rounded-full bg-[#171b20] hover:bg-white/10 text-[#a9a7a1] hover:text-[#f1ede5] flex items-center justify-center cursor-pointer">✕</button>' +
    "</div>" +
    '<form id="craftique-profile-form" class="space-y-4">' +
    '<div><label for="profile-name" class="block text-[11px] font-mono uppercase tracking-wider text-[#a9a7a1] mb-1.5">Full Name</label>' +
    '<input id="profile-name" name="name" type="text" required minlength="2" value="' + CRAFTIQUE.escapeHtml(user.name || "") + '" class="w-full bg-[#121518] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-[#f1ede5] focus:outline-none focus:border-[#c8a46a]" /></div>' +
    '<div><label for="profile-email" class="block text-[11px] font-mono uppercase tracking-wider text-[#a9a7a1] mb-1.5">Email Address</label>' +
    '<input id="profile-email" type="email" disabled value="' + CRAFTIQUE.escapeHtml(user.email || "") + '" class="w-full bg-[#121518]/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#a9a7a1] cursor-not-allowed" /></div>' +
    '<div><label for="profile-location" class="block text-[11px] font-mono uppercase tracking-wider text-[#a9a7a1] mb-1.5">Location</label>' +
    '<input id="profile-location" name="location" type="text" value="' + CRAFTIQUE.escapeHtml(user.location || "Chandigarh") + '" class="w-full bg-[#121518] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-[#f1ede5] focus:outline-none focus:border-[#c8a46a]" /></div>' +
    (isProvider
      ? '<div><label for="profile-company" class="block text-[11px] font-mono uppercase tracking-wider text-[#a9a7a1] mb-1.5">Company / Practice Name</label>' +
        '<input id="profile-company" name="companyName" type="text" value="' + CRAFTIQUE.escapeHtml(user.companyName || "") + '" class="w-full bg-[#121518] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-[#f1ede5] focus:outline-none focus:border-[#c8a46a]" /></div>'
      : "") +
    '<div id="profile-form-error" class="hidden text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2"></div>' +
    '<div class="flex items-center justify-end gap-3 pt-2">' +
    '<button type="button" id="btn-cancel-profile-modal" class="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-mono text-[#a9a7a1] cursor-pointer">Cancel</button>' +
    '<button type="submit" id="btn-save-profile" class="btn-arch-primary rounded-full px-5 py-2 text-xs cursor-pointer">Save Changes</button>' +
    "</div></form></div>";

  document.body.appendChild(modal);

  var closeModal = function () {
    if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
  };
  document.getElementById("btn-close-profile-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-cancel-profile-modal")?.addEventListener("click", closeModal);
  modal.addEventListener("click", function (ev) {
    if (ev.target === modal) closeModal();
  });

  if (user.token) {
    try {
      var latest = await fetchUserProfile();
      var nameInput = document.getElementById("profile-name");
      var locInput = document.getElementById("profile-location");
      var compInput = document.getElementById("profile-company");
      if (nameInput && latest.name) nameInput.value = latest.name;
      if (locInput && latest.location) locInput.value = latest.location;
      if (compInput && latest.companyName !== undefined) compInput.value = latest.companyName;
    } catch (_) {
    }
  }

  var form = document.getElementById("craftique-profile-form");
  form?.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var errEl = document.getElementById("profile-form-error");
    var saveBtn = document.getElementById("btn-save-profile");
    if (errEl) { errEl.classList.add("hidden"); errEl.textContent = ""; }
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = "Saving..."; }

    try {
      var payload = {
        name: (document.getElementById("profile-name")?.value || "").trim(),
        location: (document.getElementById("profile-location")?.value || "").trim(),
        companyName: isProvider ? (document.getElementById("profile-company")?.value || "").trim() : undefined
      };
      var updated = await updateUserProfile(payload);
      var remember = !!localStorage.getItem(CRAFTIQUE.keys.CURRENT_USER);
      CRAFTIQUE.setCurrentUser(updated, remember);
      CRAFTIQUE.personalizePortal(updated);
      CRAFTIQUE.showToast("Account profile updated.", "success");
      closeModal();
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message || "Failed to update profile.";
        errEl.classList.remove("hidden");
      }
      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = "Save Changes"; }
    }
  });
};

CRAFTIQUE.initializeWorkspaceControls = function () {
  var portalBody = document.querySelector("body[data-portal-role]");
  if (!portalBody) return;

  CRAFTIQUE.renderWorkspaceInsights();
  window.addEventListener("craftique:activity-updated", CRAFTIQUE.renderWorkspaceInsights);
  window.addEventListener("craftique:projects-updated", CRAFTIQUE.renderWorkspaceInsights);

  var profileTriggers = document.querySelectorAll("[data-open-profile]");
  for (var i = 0; i < profileTriggers.length; i++) {
    profileTriggers[i].addEventListener("click", function (ev) {
      ev.preventDefault();
      CRAFTIQUE.openProfileModal();
    });
  }

  var searchInput = document.getElementById("workspace-search-input");
  if (searchInput) {
    var applyFilter = function () {
      var q = (searchInput.value || "").trim().toLowerCase();
      var targets = document.querySelectorAll(
        "#homeowner-requests-tbody tr, #builder-requests-tbody tr, #pro-requests-tbody tr, #homeowner-quotes-grid > div, #builder-quotes-grid > div, #pro-quotes-grid > div"
      );
      for (var j = 0; j < targets.length; j++) {
        var el = targets[j];
        var match = !q || (el.textContent || "").toLowerCase().indexOf(q) !== -1;
        el.style.display = match ? "" : "none";
      }
    };
    searchInput.addEventListener("input", applyFilter);
    document.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        searchInput.focus();
      }
    });
  }

  var notifBtn = document.getElementById("btn-notifications");
  if (notifBtn) {
    notifBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var existing = document.getElementById("craftique-notifications-popover");
      if (existing && existing.parentNode) {
        existing.parentNode.removeChild(existing);
        notifBtn.setAttribute("aria-expanded", "false");
        return;
      }

      var events = CRAFTIQUE.buildWorkspaceEvents();
      var pop = document.createElement("div");
      pop.id = "craftique-notifications-popover";
      pop.setAttribute("role", "region");
      pop.setAttribute("aria-label", "Recent workspace activity");
      pop.className = "fixed top-16 right-4 sm:right-8 z-50 w-80 max-w-[calc(100vw-2rem)] bg-[#1c2128] border border-white/15 rounded-2xl shadow-2xl p-4 space-y-3 text-xs text-[#f1ede5]";
      var listHtml = events.length === 0
        ? '<p class="text-[#a9a7a1] py-3 text-center">No recent workspace activity.</p>'
        : events.map(function (item) {
            return (
              '<div class="p-2.5 rounded-xl bg-[#121518] border border-white/5 space-y-0.5">' +
              '<p class="text-[#f1ede5] leading-snug">' + CRAFTIQUE.escapeHtml(item.title) + "</p>" +
              '<span class="text-[10px] font-mono text-[#a9a7a1]">' + CRAFTIQUE.escapeHtml(CRAFTIQUE.formatDate(item.time)) + "</span>" +
              "</div>"
            );
          }).join("");

      pop.innerHTML =
        '<div class="flex items-center justify-between pb-2 border-b border-white/10">' +
        '<span class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#c8a46a]">Recent Activity (' + events.length + ")</span>" +
        '<button type="button" id="btn-close-notif-pop" class="text-[#a9a7a1] hover:text-[#f1ede5] cursor-pointer" aria-label="Close notifications">✕</button>' +
        "</div>" +
        '<div class="space-y-2 max-h-72 overflow-y-auto">' + listHtml + "</div>";

      document.body.appendChild(pop);
      notifBtn.setAttribute("aria-expanded", "true");

      var closePop = function () {
        if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
        notifBtn.setAttribute("aria-expanded", "false");
        document.removeEventListener("click", handleOutside);
      };
      var handleOutside = function (e) {
        if (!pop.contains(e.target) && e.target !== notifBtn) closePop();
      };
      document.getElementById("btn-close-notif-pop")?.addEventListener("click", closePop);
      window.setTimeout(function () {
        document.addEventListener("click", handleOutside);
      }, 0);
    });
  }
};

export var keys = CRAFTIQUE.keys;
export var getData = CRAFTIQUE.getData;
export var setData = CRAFTIQUE.setData;
export var removeData = CRAFTIQUE.removeData;
export var clearApplicationData = CRAFTIQUE.clearApplicationData;
export var getCurrentUser = CRAFTIQUE.getCurrentUser;
export var setCurrentUser = CRAFTIQUE.setCurrentUser;
export var clearCurrentUser = CRAFTIQUE.clearCurrentUser;
export var initializeStorage = CRAFTIQUE.initializeStorage;
export var seedProviders = CRAFTIQUE.seedProviders;
export var getInitials = CRAFTIQUE.getInitials;
export var formatDate = CRAFTIQUE.formatDate;
export var personalizePortal = CRAFTIQUE.personalizePortal;
export var updateFilterButtonStyles = CRAFTIQUE.updateFilterButtonStyles;
export var showToast = CRAFTIQUE.showToast;
export var escapeHtml = CRAFTIQUE.escapeHtml;

export default CRAFTIQUE;
