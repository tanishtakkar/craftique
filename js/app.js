var CRAFTIQUE = {};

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
    var raw = sessionStorage.getItem(CRAFTIQUE.keys.CURRENT_USER);
    if (raw === null || raw === undefined) {
      return null;
    }
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
};

CRAFTIQUE.setCurrentUser = function (user) {
  try {
    var serialized = JSON.stringify(user);
    sessionStorage.setItem(CRAFTIQUE.keys.CURRENT_USER, serialized);
  } catch (error) {

  }
};

CRAFTIQUE.clearCurrentUser = function () {
  try {
    sessionStorage.removeItem(CRAFTIQUE.keys.CURRENT_USER);
  } catch (error) {

  }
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
  var seedDate = "2026-08-21T00:00:00.000Z";

  var demoProviders = [

    {
      id: "builder_apex_01",
      name: "Apex Structural Ltd.",
      email: "apex@craftique.demo",
      password: "password123",
      role: "builder",
      category: "General Construction",
      description: "Residential and commercial construction solutions with end-to-end project coordination.",
      location: "Chandigarh",
      verified: true,
      createdAt: seedDate
    },
    {
      id: "builder_north_02",
      name: "Northline Builders",
      email: "northline@craftique.demo",
      password: "password123",
      role: "builder",
      category: "Residential Construction",
      description: "Independent homes, structural construction and renovation project execution.",
      location: "Mohali",
      verified: true,
      createdAt: seedDate
    },
    {
      id: "builder_urban_03",
      name: "UrbanFrame Construction",
      email: "urbanframe@craftique.demo",
      password: "password123",
      role: "builder",
      category: "Commercial Construction",
      description: "Commercial fit-outs, structural planning and modern construction delivery.",
      location: "Panchkula",
      verified: true,
      createdAt: seedDate
    },

    {
      id: "professional_maya_01",
      name: "Maya Sharma",
      email: "maya@craftique.demo",
      password: "password123",
      role: "professional",
      category: "Architect",
      description: "Residential architecture, planning and contemporary interior design.",
      location: "Chandigarh",
      verified: true,
      createdAt: seedDate
    },
    {
      id: "professional_arjun_02",
      name: "Arjun Design Studio",
      email: "arjun@craftique.demo",
      password: "password123",
      role: "professional",
      category: "Interior Designer",
      description: "Modern residential interiors, space planning and material coordination.",
      location: "Mohali",
      verified: true,
      createdAt: seedDate
    },
    {
      id: "professional_rohan_03",
      name: "Rohan Electrical Services",
      email: "rohan@craftique.demo",
      password: "password123",
      role: "professional",
      category: "Electrician",
      description: "Residential and commercial electrical installation and planning services.",
      location: "Panchkula",
      verified: true,
      createdAt: seedDate
    }
  ];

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

CRAFTIQUE.generateUserId = function () {
  var timestamp = Date.now();
  var randomNum = Math.floor(Math.random() * 1000);
  return "user_" + timestamp + "_" + randomNum;
};

CRAFTIQUE.showSignupFeedback = function (message, type) {
  var feedbackEl = document.getElementById("signup-feedback");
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
    feedbackEl.className = "p-3 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 block";
  } else {
    feedbackEl.className = "p-3 text-xs font-semibold bg-red-50 text-red-800 border border-red-300 block";
  }
};

CRAFTIQUE.handleSignup = function (event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  CRAFTIQUE.showSignupFeedback("", "");

  var nameInput = document.getElementById("signup-name");
  var emailInput = document.getElementById("signup-email");
  var passwordInput = document.getElementById("signup-password");
  var confirmPasswordInput = document.getElementById("signup-confirm-password");
  var termsCheckbox = document.getElementById("signup-terms");

  var name = nameInput ? nameInput.value.trim() : "";
  var rawEmail = emailInput ? emailInput.value.trim() : "";
  var email = rawEmail.toLowerCase();
  var password = passwordInput ? passwordInput.value : "";
  var confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : "";

  var role = "";
  var roleRadios = document.getElementsByName("role");
  for (var i = 0; i < roleRadios.length; i++) {
    if (roleRadios[i].checked) {
      role = roleRadios[i].value;
      break;
    }
  }

  var termsAccepted = termsCheckbox ? termsCheckbox.checked : false;

  if (!name) {
    CRAFTIQUE.showSignupFeedback("Please enter your full name.", "error");
    return;
  }

  if (!email) {
    CRAFTIQUE.showSignupFeedback("Please enter your email address.", "error");
    return;
  }

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    CRAFTIQUE.showSignupFeedback("Please enter a valid email address.", "error");
    return;
  }

  if (!password) {
    CRAFTIQUE.showSignupFeedback("Please create a password.", "error");
    return;
  }

  if (password.length < 6) {
    CRAFTIQUE.showSignupFeedback("Password must contain at least 6 characters.", "error");
    return;
  }

  if (password !== confirmPassword) {
    CRAFTIQUE.showSignupFeedback("Passwords do not match.", "error");
    return;
  }

  if (!role) {
    CRAFTIQUE.showSignupFeedback("Please select your role.", "error");
    return;
  }

  if (role !== "homeowner" && role !== "builder" && role !== "professional") {
    CRAFTIQUE.showSignupFeedback("Please select a valid account role.", "error");
    return;
  }

  if (!termsAccepted) {
    CRAFTIQUE.showSignupFeedback("Please accept the Terms of Service and Privacy Policy.", "error");
    return;
  }

  var users = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
  var emailExists = users.some(function (user) {
    return user.email && user.email.toLowerCase() === email.toLowerCase();
  });

  if (emailExists) {
    CRAFTIQUE.showSignupFeedback("An account with this email address already exists.", "error");
    return;
  }

  var category = "";
  var description = "";

  if (role === "homeowner") {
    category = "Residential Homeowner";
    description = "Registered CRAFTIQUE homeowner account.";
  } else if (role === "builder") {
    category = "Construction Builder";
    description = "Registered CRAFTIQUE builder account.";
  } else if (role === "professional") {
    category = "Construction Professional";
    description = "Registered CRAFTIQUE professional account.";
  }

  var newUserId = CRAFTIQUE.generateUserId();

  var newUser = {
    id: newUserId,
    name: name,
    email: email,
    password: password,
    role: role,
    category: category,
    description: description,
    location: "",
    verified: false,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  CRAFTIQUE.setData(CRAFTIQUE.keys.USERS, users);

  CRAFTIQUE.showSignupFeedback("Account created successfully. Redirecting to login...", "success");

  window.setTimeout(function () {
    window.location.href = "login.html";
  }, 1200);
};

CRAFTIQUE.initializeSignupPage = function () {
  var signupForm = document.getElementById("signup-form");
  if (!signupForm) {
    return;
  }
  signupForm.addEventListener("submit", CRAFTIQUE.handleSignup);
};

CRAFTIQUE.showLoginFeedback = function (message, type) {
  var feedbackEl = document.getElementById("login-feedback");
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
    feedbackEl.className = "p-3 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 block";
  } else {
    feedbackEl.className = "p-3 text-xs font-semibold bg-red-50 text-red-800 border border-red-300 block";
  }
};

CRAFTIQUE.getPortalPathByRole = function (role, fromPortal) {
  var prefix = fromPortal ? "../" : "";
  if (role === "homeowner") {
    return prefix + "homeowner/index.html";
  } else if (role === "builder") {
    return prefix + "builder/index.html";
  } else if (role === "professional") {
    return prefix + "professional/index.html";
  }
  return prefix + "login.html";
};

CRAFTIQUE.redirectByRole = function (role) {
  if (role === "homeowner" || role === "builder" || role === "professional") {
    window.location.href = CRAFTIQUE.getPortalPathByRole(role, false);
  } else {
    CRAFTIQUE.clearCurrentUser();
    CRAFTIQUE.showLoginFeedback("Your account role could not be verified.", "error");
  }
};

CRAFTIQUE.isValidSessionUser = function (user) {
  if (!user || typeof user !== "object") {
    return false;
  }
  if (!user.id || typeof user.id !== "string" || user.id.trim() === "") {
    return false;
  }
  if (!user.name || typeof user.name !== "string" || user.name.trim() === "") {
    return false;
  }
  if (!user.email || typeof user.email !== "string" || user.email.trim() === "") {
    return false;
  }
  if (
    user.role !== "homeowner" &&
    user.role !== "builder" &&
    user.role !== "professional"
  ) {
    return false;
  }
  return true;
};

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

CRAFTIQUE.initializeExploreAuthState = function () {

  var portalBody = document.querySelector("body[data-portal-role]");
  if (portalBody) {
    return;
  }

  var authContainer = document.getElementById("auth-actions");
  if (!authContainer) {
    return;
  }

  var currentUser = CRAFTIQUE.getCurrentUser();

  if (!CRAFTIQUE.isValidSessionUser(currentUser)) {

    return;
  }

  var workspacePath = "";
  var workspaceLabel = "";

  if (currentUser.role === "homeowner") {
    workspacePath = "homeowner/index.html";
    workspaceLabel = "Homeowner Workspace";
  } else if (currentUser.role === "builder") {
    workspacePath = "builder/index.html";
    workspaceLabel = "Builder Workspace";
  } else if (currentUser.role === "professional") {
    workspacePath = "professional/index.html";
    workspaceLabel = "Professional Workspace";
  } else {
    return;
  }

  var initials = CRAFTIQUE.getInitials(currentUser.name);

  authContainer.innerHTML =
    '<div class="flex items-center gap-3">' +
      '<div class="hidden sm:flex items-center gap-2 pr-2 border-r border-white/10">' +
        '<div class="w-7 h-7 rounded-full bg-[#c8a46a] text-[#121518] font-editorial font-bold text-[10px] flex items-center justify-center border border-[#e0c08a]/60">' +
          initials +
        '</div>' +
        '<span class="text-xs text-[#f1ede5] font-medium truncate max-w-[120px]">' + currentUser.name + '</span>' +
      '</div>' +
      '<a href="' + workspacePath + '" class="btn-arch-primary text-xs px-4 py-2 rounded-full shadow-lg uppercase font-mono tracking-wider inline-flex items-center gap-1.5">' +
        '<span>' + workspaceLabel + '</span>' +
        '<span class="text-[10px]">→</span>' +
      '</a>' +
      '<button type="button" id="btn-explore-logout" data-action="logout" class="text-xs font-mono uppercase tracking-wider text-[#a9a7a1] hover:text-rose-400 px-3 py-2 transition-colors">' +
        'Logout' +
      '</button>' +
    '</div>';

  var logoutBtn = document.getElementById("btn-explore-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", CRAFTIQUE.handleLogout);
  }
};

CRAFTIQUE.updatePublicAuthUI = CRAFTIQUE.initializeExploreAuthState;

CRAFTIQUE.protectPortal = function () {
  var portalBody = document.querySelector("body[data-portal-role]");
  if (!portalBody) {
    return false;
  }

  var requiredRole = portalBody.getAttribute("data-portal-role");
  var currentUser = CRAFTIQUE.getCurrentUser();

  if (!CRAFTIQUE.isValidSessionUser(currentUser)) {
    CRAFTIQUE.clearCurrentUser();
    window.location.href = "../login.html";
    return false;
  }

  if (currentUser.role !== requiredRole) {
    var targetPath = CRAFTIQUE.getPortalPathByRole(currentUser.role, true);
    window.location.href = targetPath;
    return false;
  }

  CRAFTIQUE.personalizePortal(currentUser);
  return true;
};

CRAFTIQUE.handleLogin = function (event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  CRAFTIQUE.showLoginFeedback("", "");

  var emailInput = document.getElementById("login-email");
  var passwordInput = document.getElementById("login-password");

  var rawEmail = emailInput ? emailInput.value.trim() : "";
  var email = rawEmail.toLowerCase();
  var password = passwordInput ? passwordInput.value.trim() : "";

  if (!email) {
    CRAFTIQUE.showLoginFeedback("Please enter your email address.", "error");
    return;
  }

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    CRAFTIQUE.showLoginFeedback("Please enter a valid email address.", "error");
    return;
  }

  if (!password) {
    CRAFTIQUE.showLoginFeedback("Please enter your password.", "error");
    return;
  }

  var users = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
  var matchedUser = users.find(function (user) {
    return (
      user &&
      user.email &&
      user.email.toLowerCase() === email &&
      user.password === password
    );
  });

  if (!matchedUser) {
    CRAFTIQUE.showLoginFeedback("Invalid email address or password.", "error");
    return;
  }

  if (
    matchedUser.role !== "homeowner" &&
    matchedUser.role !== "builder" &&
    matchedUser.role !== "professional"
  ) {
    CRAFTIQUE.clearCurrentUser();
    CRAFTIQUE.showLoginFeedback("Your account role could not be verified.", "error");
    return;
  }

  CRAFTIQUE.setCurrentUser(matchedUser);

  CRAFTIQUE.showLoginFeedback("Login successful. Opening your workspace...", "success");

  window.setTimeout(function () {
    CRAFTIQUE.redirectByRole(matchedUser.role);
  }, 1000);
};

CRAFTIQUE.initializeLoginPage = function () {
  var loginForm = document.getElementById("login-form");
  if (!loginForm) {
    return;
  }
  loginForm.addEventListener("submit", CRAFTIQUE.handleLogin);
};

CRAFTIQUE.handleLogout = function (event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }
  CRAFTIQUE.clearCurrentUser();
  var portalBody = document.querySelector("body[data-portal-role]");
  window.location.href = portalBody ? "../login.html" : "login.html";
};

CRAFTIQUE.initializeLogoutHandlers = function () {
  var logoutElements = document.querySelectorAll(
    "#btn-portal-logout, #logout-btn, [data-action=\"logout\"], .logout-btn"
  );
  for (var i = 0; i < logoutElements.length; i++) {
    logoutElements[i].addEventListener("click", CRAFTIQUE.handleLogout);
  }
};

CRAFTIQUE.exploreState = {
  searchTerm: "",
  category: "all",
  sortBy: "recommended"
};

CRAFTIQUE.getProviders = function () {
  var users = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
  return users.filter(function (user) {
    return user && (user.role === "builder" || user.role === "professional");
  });
};

CRAFTIQUE.renderProviders = function (providers) {
  var grid = document.getElementById("provider-grid");
  var countEl = document.getElementById("provider-count");
  if (!grid) {
    return;
  }

  if (countEl) {
    countEl.textContent = providers.length;
  }

  if (!providers || providers.length === 0) {
    grid.innerHTML =
      '<div class="col-span-full py-16 px-6 text-center bg-white border border-slate-200 geo-card space-y-3">' +
      '  <div class="w-12 h-12 mx-auto bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200">' +
      '    <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
      '      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />' +
      '    </svg>' +
      '  </div>' +
      '  <h3 class="font-display text-lg font-black text-slate-900 uppercase tracking-wide">NO PROVIDERS FOUND</h3>' +
      '  <p class="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">Try changing your search or category filter to discover platform builders and professionals.</p>' +
      '</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < providers.length; i++) {
    var p = providers[i];
    var initials = CRAFTIQUE.getInitials(p.name);
    var roleLabel = p.role === "builder" ? "Builder" : "Professional";
    var categoryLabel = p.category || (p.role === "builder" ? "General Construction" : "Specialist Professional");
    var descriptionText = p.description || "Registered CRAFTIQUE construction specialist.";
    var locationText = (p.location && p.location.trim() !== "") ? p.location : "Location not specified";

    var badgeHtml = "";
    if (p.verified) {
      if (p.role === "builder") {
        badgeHtml = '<span class="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">Verified Builder</span>';
      } else {
        badgeHtml = '<span class="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-bold uppercase tracking-wider">Verified Professional</span>';
      }
    }

    html +=
      '<div class="geo-card p-6 flex flex-col justify-between group">' +
      '  <div class="space-y-4">' +
      '    <div class="flex items-start justify-between">' +
      '      <div class="w-12 h-12 bg-slate-900 text-amber-400 font-display font-black text-lg flex items-center justify-center border border-slate-800 shadow-[2px_2px_0px_rgba(245,158,11,1)]">' +
      initials +
      '      </div>' +
      badgeHtml +
      '    </div>' +
      '    <div>' +
      '      <span class="role-tag text-[10px] block mb-1">' + categoryLabel + '</span>' +
      '      <h3 class="font-display text-xl font-bold text-slate-900">' + p.name + '</h3>' +
      '      <p class="text-xs text-slate-600 mt-2 leading-relaxed">' + descriptionText + '</p>' +
      '    </div>' +
      '    <div class="grid grid-cols-2 gap-2 pt-2 text-[11px] font-medium text-slate-500 border-t border-slate-100">' +
      '      <div>' +
      '        <span class="block text-[10px] uppercase text-slate-400 font-bold">Location</span>' +
      '        <span class="text-slate-800 font-semibold">' + locationText + '</span>' +
      '      </div>' +
      '      <div>' +
      '        <span class="block text-[10px] uppercase text-slate-400 font-bold">Account Role</span>' +
      '        <span class="text-slate-800 font-semibold">' + roleLabel + '</span>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between">' +
      '    <span class="text-xs font-mono text-slate-400 font-bold">' + (p.id || "PRV") + '</span>' +
      '    <button type="button" data-action="view-profile" data-provider-id="' + p.id + '" class="px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-900 bg-white hover:bg-slate-900 hover:text-white border border-slate-900 transition-colors cursor-pointer">View Profile</button>' +
      '  </div>' +
      '</div>';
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

    if (cat === "all") {
      return true;
    } else if (cat === "builders" || cat === "builder") {
      return pRole === "builder";
    } else if (cat === "architects" || cat === "architect") {
      return pCat.includes("architect");
    } else if (cat === "interior") {
      return pCat.includes("interior");
    } else if (cat === "electricians" || cat === "electrician") {
      return pCat.includes("electrician");
    } else if (cat === "carpenters" || cat === "carpenter") {
      return pCat.includes("carpenter");
    } else if (cat === "plumbers" || cat === "plumber") {
      return pCat.includes("plumber");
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

CRAFTIQUE.updateFilterButtonStyles = function (selectedCat) {
  var container = document.getElementById("explore-category-filters");
  if (!container) return;
  var buttons = container.querySelectorAll("button[data-category]");
  for (var i = 0; i < buttons.length; i++) {
    var btn = buttons[i];
    var btnCat = btn.getAttribute("data-category");
    if (btnCat === selectedCat) {
      btn.className = "px-3.5 py-2 bg-slate-900 text-white shadow-[2px_2px_0px_rgba(245,158,11,1)] whitespace-nowrap transition-colors";
    } else {
      btn.className = "px-3.5 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 whitespace-nowrap transition-colors";
    }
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
    feedbackEl.className = "p-3 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 block";
  } else {
    feedbackEl.className = "p-3 text-xs font-semibold bg-red-50 text-red-800 border border-red-300 block";
  }
};

CRAFTIQUE.openProviderModal = function (providerId) {
  var users = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
  var provider = users.find(function (u) {
    return u && u.id === providerId;
  });

  if (!provider) {
    return;
  }

  CRAFTIQUE.selectedProvider = provider;

  var nameEl = document.getElementById("modal-provider-name");
  var roleEl = document.getElementById("modal-provider-role");
  var catEl = document.getElementById("modal-provider-category");
  var descEl = document.getElementById("modal-provider-description");
  var locEl = document.getElementById("modal-provider-location");
  var idEl = document.getElementById("modal-provider-id");
  var initialsEl = document.getElementById("modal-provider-initials");
  var badgeContainer = document.getElementById("modal-provider-badge-container");

  if (nameEl) nameEl.textContent = provider.name;
  if (roleEl) roleEl.textContent = provider.role === "builder" ? "Builder" : "Professional";
  if (catEl) catEl.textContent = provider.category || (provider.role === "builder" ? "General Construction" : "Specialist Professional");
  if (descEl) descEl.textContent = provider.description || "Registered CRAFTIQUE construction specialist.";
  if (locEl) locEl.textContent = (provider.location && provider.location.trim() !== "") ? provider.location : "Location not specified";
  if (idEl) idEl.textContent = provider.id;
  if (initialsEl) initialsEl.textContent = CRAFTIQUE.getInitials(provider.name);

  if (badgeContainer) {
    if (provider.verified) {
      if (provider.role === "builder") {
        badgeContainer.innerHTML = '<span class="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">Verified Builder</span>';
      } else {
        badgeContainer.innerHTML = '<span class="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-800 text-[10px] font-bold uppercase tracking-wider">Verified Professional</span>';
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
    if (authNoticeTitle) authNoticeTitle.textContent = "Homeowner Access Required";
    if (authNoticeText) {
      var roleTitle = currentUser.role === "builder" ? "Builder" : "Professional";
      authNoticeText.textContent = "Only Homeowner accounts can submit construction requests. You are currently signed in as a " + roleTitle + ".";
    }
    if (authNoticeActions) {
      authNoticeActions.innerHTML =
        '<button type="button" data-action="logout" class="px-5 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors">Switch Account</button>';
    }
  } else {

    if (formContainer) formContainer.classList.add("hidden");
    if (authNotice) authNotice.classList.remove("hidden");
    if (authNoticeTitle) authNoticeTitle.textContent = "Homeowner Access Required";
    if (authNoticeText) {
      authNoticeText.textContent = "Please sign in with a Homeowner account to submit direct construction requests to this provider.";
    }
    if (authNoticeActions) {
      authNoticeActions.innerHTML =
        '<a href="login.html" class="px-5 py-2 bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors">Login</a>' +
        '<a href="signup.html" class="px-5 py-2 bg-amber-500 text-slate-950 text-xs font-bold uppercase tracking-wider hover:bg-amber-400 transition-colors">Register</a>';
    }
  }

  var modal = document.getElementById("provider-detail-modal");
  if (modal) {
    modal.classList.remove("hidden");
  }
};

CRAFTIQUE.closeProviderModal = function () {
  var modal = document.getElementById("provider-detail-modal");
  if (modal) {
    modal.classList.add("hidden");
  }
  CRAFTIQUE.selectedProvider = null;
  CRAFTIQUE.showRequestFeedback("", "");
  var reqForm = document.getElementById("request-form");
  if (reqForm) {
    reqForm.reset();
  }
};

CRAFTIQUE.handleRequestSubmit = function (event) {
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

  var title = titleInput ? titleInput.value.trim() : "";
  var projectType = projectTypeInput ? projectTypeInput.value.trim() : "";
  var location = locationInput ? locationInput.value.trim() : "";
  var budget = budgetInput ? budgetInput.value.trim() : "";
  var description = descriptionInput ? descriptionInput.value.trim() : "";

  if (!title) {
    CRAFTIQUE.showRequestFeedback("Please enter a project title.", "error");
    return;
  }

  if (!projectType) {
    CRAFTIQUE.showRequestFeedback("Please select a project type.", "error");
    return;
  }

  if (!location) {
    CRAFTIQUE.showRequestFeedback("Please enter the project location.", "error");
    return;
  }

  if (!budget) {
    CRAFTIQUE.showRequestFeedback("Please select a budget range.", "error");
    return;
  }

  if (!description) {
    CRAFTIQUE.showRequestFeedback("Please describe your project.", "error");
    return;
  }
  if (description.length < 20) {
    CRAFTIQUE.showRequestFeedback("Project description must contain at least 20 characters.", "error");
    return;
  }

  var requests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
  var isDuplicate = requests.some(function (r) {
    return (
      r &&
      r.homeownerId === currentUser.id &&
      r.providerId === CRAFTIQUE.selectedProvider.id &&
      (r.title || "").toLowerCase().trim() === title.toLowerCase() &&
      r.status === "pending"
    );
  });

  if (isDuplicate) {
    CRAFTIQUE.showRequestFeedback("You already have a pending request with this provider for this project.", "error");
    return;
  }

  var randomNum = Math.floor(1000 + Math.random() * 9000);
  var newRequest = {
    id: "request_" + Date.now() + "_" + randomNum,
    homeownerId: currentUser.id,
    homeownerName: currentUser.name,
    providerId: CRAFTIQUE.selectedProvider.id,
    providerName: CRAFTIQUE.selectedProvider.name,
    providerRole: CRAFTIQUE.selectedProvider.role,
    title: title,
    projectType: projectType,
    location: location,
    budget: budget,
    description: description,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  requests.push(newRequest);
  CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, requests);

  CRAFTIQUE.showRequestFeedback("Request sent successfully to " + CRAFTIQUE.selectedProvider.name + ".", "success");

  var reqForm = document.getElementById("request-form");
  if (reqForm) {
    reqForm.reset();
  }

  window.setTimeout(function () {
    CRAFTIQUE.closeProviderModal();
  }, 1200);
};

CRAFTIQUE.initializeExplorePage = function () {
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
  if (backdropClickable) {
    backdropClickable.addEventListener("click", CRAFTIQUE.closeProviderModal);
  }

  if (requestForm) {
    requestForm.addEventListener("submit", CRAFTIQUE.handleRequestSubmit);
  }

  CRAFTIQUE.refreshProviderDirectory();
};

CRAFTIQUE.formatDate = function (isoString) {
  if (!isoString) return "Recent";
  try {
    var date = new Date(isoString);
    if (isNaN(date.getTime())) return "Recent";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var day = date.getDate();
    var month = months[date.getMonth()];
    var year = date.getFullYear();
    return day + " " + month + " " + year;
  } catch (e) {
    return "Recent";
  }
};

CRAFTIQUE.getProviderRequests = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return [];
  }
  var allRequests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
  return allRequests.filter(function (req) {
    return req && req.providerId === currentUser.id;
  });
};

CRAFTIQUE.updateRequestStatus = function (requestId, newStatus) {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return;
  }

  if (newStatus !== "accepted" && newStatus !== "declined") {
    return;
  }

  var allRequests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
  var targetIndex = allRequests.findIndex(function (r) {
    return r && r.id === requestId;
  });

  if (targetIndex === -1) {
    return;
  }

  var targetRequest = allRequests[targetIndex];

  if (targetRequest.providerId !== currentUser.id) {
    console.warn("Unauthorized attempt to modify request belonging to another provider.");
    return;
  }

  if (targetRequest.status !== "pending") {
    return;
  }

  targetRequest.status = newStatus;
  targetRequest.updatedAt = new Date().toISOString();

  allRequests[targetIndex] = targetRequest;
  CRAFTIQUE.setData(CRAFTIQUE.keys.REQUESTS, allRequests);

  if (currentUser.role === "builder") {
    CRAFTIQUE.renderBuilderRequestPipeline();
  } else if (currentUser.role === "professional") {
    CRAFTIQUE.renderProfessionalRequestPipeline();
  }
  CRAFTIQUE.renderProviderQuotes();
};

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
        '  <span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">Pending</span>' +
        '  <button type="button" data-action="accept-request" data-request-id="' + req.id + '" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">Accept</button>' +
        '  <button type="button" data-action="decline-request" data-request-id="' + req.id + '" class="px-2.5 py-1 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">Decline</button>' +
        '</div>';
    } else if (req.status === "accepted") {
      var hasQuote = allQuotes.some(function (q) {
        return q && q.requestId === req.id && q.providerId === currentUser.id;
      });
      if (hasQuote) {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">Accepted</span>' +
          '  <span class="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-300 text-[10px] font-bold uppercase tracking-wider">Quote Sent</span>' +
          '</div>';
      } else {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">Accepted</span>' +
          '  <button type="button" data-action="open-quote-modal" data-request-id="' + req.id + '" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-[1px_1px_0px_rgba(15,23,42,1)]">Create Quote</button>' +
          '</div>';
      }
    } else if (req.status === "declined") {
      statusHtml = '<span class="px-2.5 py-1 bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold uppercase tracking-wider">Declined</span>';
    } else {
      statusHtml = '<span class="px-2.5 py-1 bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-bold uppercase tracking-wider">' + (req.status || "Pending") + '</span>';
    }

    html +=
      '<tr class="hover:bg-slate-50/80 transition-colors">' +
      '  <td class="py-3.5 px-3">' +
      '    <span class="font-bold text-slate-900 block">' + (req.title || "Untitled Project") + '</span>' +
      '    <span class="text-[10px] text-slate-400 font-mono">' + (req.id || "REQ") + '</span>' +
      '  </td>' +
      '  <td class="py-3.5 px-3 text-slate-800 font-semibold">' + (req.homeownerName || "Homeowner") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-600">' + (req.projectType || "General") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-600">' + (req.location || "Site Location") + '</td>' +
      '  <td class="py-3.5 px-3 font-semibold text-slate-900">' + (req.budget || "N/A") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-500">' + CRAFTIQUE.formatDate(req.createdAt) + '</td>' +
      '  <td class="py-3.5 px-3 text-right">' + statusHtml + '</td>' +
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
        '  <span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">Pending</span>' +
        '  <button type="button" data-action="accept-request" data-request-id="' + req.id + '" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">Accept</button>' +
        '  <button type="button" data-action="decline-request" data-request-id="' + req.id + '" class="px-2.5 py-1 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-300 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">Decline</button>' +
        '</div>';
    } else if (req.status === "accepted") {
      var hasQuote = allQuotes.some(function (q) {
        return q && q.requestId === req.id && q.providerId === currentUser.id;
      });
      if (hasQuote) {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">Accepted</span>' +
          '  <span class="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-300 text-[10px] font-bold uppercase tracking-wider">Quote Sent</span>' +
          '</div>';
      } else {
        statusHtml =
          '<div class="flex items-center justify-end gap-1.5 flex-wrap">' +
          '  <span class="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">Accepted</span>' +
          '  <button type="button" data-action="open-quote-modal" data-request-id="' + req.id + '" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-[1px_1px_0px_rgba(15,23,42,1)]">Create Quote</button>' +
          '</div>';
      }
    } else if (req.status === "declined") {
      statusHtml = '<span class="px-2.5 py-1 bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold uppercase tracking-wider">Declined</span>';
    } else {
      statusHtml = '<span class="px-2.5 py-1 bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-bold uppercase tracking-wider">' + (req.status || "Pending") + '</span>';
    }

    html +=
      '<tr class="hover:bg-slate-50/80 transition-colors">' +
      '  <td class="py-3.5 px-3">' +
      '    <span class="font-bold text-slate-900 block">' + (req.title || "Untitled Specification") + '</span>' +
      '    <span class="text-[10px] text-slate-400 font-mono">' + (req.id || "REQ") + '</span>' +
      '  </td>' +
      '  <td class="py-3.5 px-3 text-slate-800 font-semibold">' + (req.homeownerName || "Homeowner") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-600">' + (req.projectType || "Specialist") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-600">' + (req.location || "Site Location") + '</td>' +
      '  <td class="py-3.5 px-3 font-semibold text-slate-900">' + (req.budget || "N/A") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-500">' + CRAFTIQUE.formatDate(req.createdAt) + '</td>' +
      '  <td class="py-3.5 px-3 text-right">' + statusHtml + '</td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
};

CRAFTIQUE.initializeProviderPipelines = function () {
  var builderPipeline = document.getElementById("request-pipeline");
  var proPipeline = document.getElementById("my-requests-pipeline");

  if (builderPipeline) {
    builderPipeline.addEventListener("click", function (e) {
      var target = e.target;
      var acceptBtn = target.closest('button[data-action="accept-request"]');
      var declineBtn = target.closest('button[data-action="decline-request"]');
      var quoteBtn = target.closest('button[data-action="open-quote-modal"]');
      if (acceptBtn) {
        var reqId = acceptBtn.getAttribute("data-request-id");
        if (reqId) CRAFTIQUE.updateRequestStatus(reqId, "accepted");
      } else if (declineBtn) {
        var reqId2 = declineBtn.getAttribute("data-request-id");
        if (reqId2) CRAFTIQUE.updateRequestStatus(reqId2, "declined");
      } else if (quoteBtn) {
        var reqId3 = quoteBtn.getAttribute("data-request-id");
        if (reqId3) CRAFTIQUE.openQuoteModal(reqId3);
      }
    });
    CRAFTIQUE.renderBuilderRequestPipeline();
  }

  if (proPipeline) {
    proPipeline.addEventListener("click", function (e) {
      var target = e.target;
      var acceptBtn = target.closest('button[data-action="accept-request"]');
      var declineBtn = target.closest('button[data-action="decline-request"]');
      var quoteBtn = target.closest('button[data-action="open-quote-modal"]');
      if (acceptBtn) {
        var reqId = acceptBtn.getAttribute("data-request-id");
        if (reqId) CRAFTIQUE.updateRequestStatus(reqId, "accepted");
      } else if (declineBtn) {
        var reqId2 = declineBtn.getAttribute("data-request-id");
        if (reqId2) CRAFTIQUE.updateRequestStatus(reqId2, "declined");
      } else if (quoteBtn) {
        var reqId3 = quoteBtn.getAttribute("data-request-id");
        if (reqId3) CRAFTIQUE.openQuoteModal(reqId3);
      }
    });
    CRAFTIQUE.renderProfessionalRequestPipeline();
  }
};

CRAFTIQUE.getHomeownerRequests = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return [];
  }
  var allRequests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
  return allRequests.filter(function (req) {
    return req && req.homeownerId === currentUser.id;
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
      statusBadge = '<span class="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">Pending</span>';
      insightText = '<span class="block text-[9px] font-mono text-amber-600 font-bold uppercase tracking-wider mt-1">WAITING FOR PROVIDER RESPONSE</span>';
    } else if (req.status === "accepted") {
      statusBadge = '<span class="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">Accepted</span>';
      insightText = '<span class="block text-[9px] font-mono text-emerald-600 font-bold uppercase tracking-wider mt-1">REQUEST ACCEPTED BY PROVIDER</span>';
    } else if (req.status === "declined") {
      statusBadge = '<span class="px-2.5 py-1 bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold uppercase tracking-wider">Declined</span>';
      insightText = '<span class="block text-[9px] font-mono text-red-600 font-bold uppercase tracking-wider mt-1">REQUEST DECLINED BY PROVIDER</span>';
    } else {
      statusBadge = '<span class="px-2.5 py-1 bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-bold uppercase tracking-wider">' + (req.status || "Pending") + '</span>';
      insightText = '<span class="block text-[9px] font-mono text-slate-500 font-bold uppercase tracking-wider mt-1">STATUS UPDATED</span>';
    }

    var providerRoleLabel = req.providerRole ? (req.providerRole.charAt(0).toUpperCase() + req.providerRole.slice(1)) : "Provider";

    html +=
      '<tr class="hover:bg-slate-50/80 transition-colors">' +
      '  <td class="py-3.5 px-3">' +
      '    <span class="font-bold text-slate-900 block">' + (req.title || "Untitled Project") + '</span>' +
      '    <span class="text-[10px] text-slate-400 font-mono">' + (req.id || "REQ") + '</span>' +
      '  </td>' +
      '  <td class="py-3.5 px-3">' +
      '    <span class="font-semibold text-slate-800 block">' + (req.providerName || "Assigned Provider") + '</span>' +
      '    <span class="text-[10px] text-slate-500 uppercase font-mono">' + providerRoleLabel + '</span>' +
      '  </td>' +
      '  <td class="py-3.5 px-3 text-slate-600">' + (req.projectType || "General") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-600">' + (req.location || "Site Location") + '</td>' +
      '  <td class="py-3.5 px-3 font-semibold text-slate-900">' + (req.budget || "N/A") + '</td>' +
      '  <td class="py-3.5 px-3 text-slate-500">' + CRAFTIQUE.formatDate(req.createdAt) + '</td>' +
      '  <td class="py-3.5 px-3 text-right">' +
      '    <div>' + statusBadge + '</div>' +
      '    ' + insightText +
      '  </td>' +
      '</tr>';
  }

  tbody.innerHTML = html;
};

CRAFTIQUE.initializeHomeownerRequests = function () {
  var recentSection = document.getElementById("recent-requests");
  if (recentSection) {
    CRAFTIQUE.renderHomeownerRequests();
  }
};

CRAFTIQUE.getProviderQuotes = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return [];
  }
  var allQuotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
  return allQuotes.filter(function (q) {
    return q && q.providerId === currentUser.id;
  });
};

CRAFTIQUE.renderProviderQuotes = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return;
  }

  var isBuilder = currentUser.role === "builder";
  var grid = document.getElementById(isBuilder ? "builder-quotes-grid" : "pro-quotes-grid");
  var emptyState = document.getElementById(isBuilder ? "builder-quotes-empty" : "pro-quotes-empty");
  var countTitle = document.getElementById(isBuilder ? "builder-quote-count-title" : "pro-quote-count-title");
  var statActive = document.getElementById(isBuilder ? "stat-builder-active-quotes" : "stat-pro-active-quotes");

  var myQuotes = CRAFTIQUE.getProviderQuotes();

  var activeQuotesCount = myQuotes.filter(function (q) {
    return q && q.status === "sent";
  }).length;

  if (statActive) {
    statActive.textContent = activeQuotesCount < 10 ? "0" + activeQuotesCount : String(activeQuotesCount);
  }

  if (countTitle) {
    countTitle.textContent = (isBuilder ? "Quote Overview (" : "Quote Activity (") + myQuotes.length + ")";
  }

  if (!grid) {
    return;
  }

  var sortedQuotes = myQuotes.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  if (sortedQuotes.length === 0) {
    grid.innerHTML = "";
    grid.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  grid.classList.remove("hidden");
  if (emptyState) emptyState.classList.add("hidden");

  var html = "";
  for (var i = 0; i < sortedQuotes.length; i++) {
    var quote = sortedQuotes[i];
    var formattedAmount = Number(quote.amount || 0).toLocaleString("en-IN");
    var shortId = quote.id ? ("EST-" + quote.id.slice(-4).toUpperCase()) : "EST-0000";

    var statusLabel = "SENT";
    var badgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";
    var footerStatusText = "AWAITING HOMEOWNER DECISION";
    var footerStatusClass = "text-amber-700 font-bold uppercase";
    var cardBorderClass = "border-l-emerald-500";

    if (quote.status === "accepted") {
      statusLabel = "QUOTE ACCEPTED";
      badgeClass = "bg-emerald-100 text-emerald-900 border-emerald-300 font-bold";
      footerStatusText = "QUOTE ACCEPTED";
      footerStatusClass = "text-emerald-700 font-bold uppercase";
      cardBorderClass = "border-l-emerald-600";
    } else if (quote.status === "declined") {
      statusLabel = "QUOTE DECLINED";
      badgeClass = "bg-rose-50 text-rose-800 border-rose-200 font-bold";
      footerStatusText = "QUOTE DECLINED";
      footerStatusClass = "text-rose-700 font-bold uppercase";
      cardBorderClass = "border-l-rose-400";
    }

    html +=
      '<div class="geo-card p-5 flex flex-col justify-between space-y-3 border-l-4 ' + cardBorderClass + '">' +
      '  <div class="space-y-2">' +
      '    <div class="flex items-center justify-between">' +
      '      <span class="px-2 py-0.5 border text-[10px] uppercase tracking-wider ' + badgeClass + '">' +
      '        ' + statusLabel +
      '      </span>' +
      '      <span class="text-[10px] font-mono text-slate-400">' + shortId + '</span>' +
      '    </div>' +
      '    <div>' +
      '      <h4 class="font-display font-bold text-sm text-slate-900">' + (quote.title || "Project Quote") + '</h4>' +
      '      <span class="text-[11px] text-slate-500 block">Client: ' + (quote.homeownerName || "Homeowner") + '</span>' +
      '    </div>' +
      '    <div class="pt-1">' +
      '      <span class="text-[10px] text-slate-400 uppercase font-bold block">' + (isBuilder ? "Total Estimate" : "Estimated Fee") + '</span>' +
      '      <span class="font-display text-xl font-black text-slate-900">₹' + formattedAmount + '</span>' +
      '    </div>' +
      '    <div class="text-[11px] text-slate-600">' +
      '      <span class="text-slate-400 font-medium">Timeline:</span> <span class="font-semibold text-slate-800">' + (quote.timeline || "N/A") + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="pt-2 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-between">' +
      '    <span>Sent: ' + CRAFTIQUE.formatDate(quote.createdAt) + '</span>' +
      '    <span class="' + footerStatusClass + '">' + footerStatusText + '</span>' +
      '  </div>' +
      '</div>';
  }

  grid.innerHTML = html;
};

CRAFTIQUE.openQuoteModal = function (requestId) {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser)) {
    return;
  }
  if (currentUser.role !== "builder" && currentUser.role !== "professional") {
    return;
  }

  var allRequests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
  var selectedRequest = null;
  for (var i = 0; i < allRequests.length; i++) {
    if (allRequests[i] && allRequests[i].id === requestId) {
      selectedRequest = allRequests[i];
      break;
    }
  }

  if (!selectedRequest || selectedRequest.providerId !== currentUser.id || selectedRequest.status !== "accepted") {
    return;
  }

  var quotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
  var isDuplicate = quotes.some(function (q) {
    return q && q.requestId === selectedRequest.id && q.providerId === currentUser.id;
  });
  if (isDuplicate) {
    alert("A quote has already been created for this request.");
    return;
  }

  var modal = document.getElementById("quote-modal");
  var titleEl = document.getElementById("quote-context-title");
  var clientEl = document.getElementById("quote-context-client");
  var typeEl = document.getElementById("quote-context-type");
  var locEl = document.getElementById("quote-context-location");
  var budgetEl = document.getElementById("quote-context-budget");
  var reqIdInput = document.getElementById("quote-request-id-input");
  var errorBanner = document.getElementById("quote-form-error");
  var form = document.getElementById("quote-creation-form");

  if (titleEl) titleEl.textContent = selectedRequest.title || "Untitled Project";
  if (clientEl) clientEl.textContent = selectedRequest.homeownerName || "Homeowner Client";
  if (typeEl) typeEl.textContent = selectedRequest.projectType || "General";
  if (locEl) locEl.textContent = selectedRequest.location || "Site Location";
  if (budgetEl) budgetEl.textContent = selectedRequest.budget || "N/A";
  if (reqIdInput) reqIdInput.value = selectedRequest.id;

  if (errorBanner) {
    errorBanner.textContent = "";
    errorBanner.classList.add("hidden");
  }

  if (form) {
    form.reset();
  }
  if (reqIdInput) {
    reqIdInput.value = selectedRequest.id;
  }

  if (modal) {
    modal.classList.remove("hidden");
  }
};

CRAFTIQUE.closeQuoteModal = function () {
  var modal = document.getElementById("quote-modal");
  if (modal) {
    modal.classList.add("hidden");
  }
  var errorBanner = document.getElementById("quote-form-error");
  if (errorBanner) {
    errorBanner.textContent = "";
    errorBanner.classList.add("hidden");
  }
};

CRAFTIQUE.handleQuoteSubmit = function (e) {
  if (e && e.preventDefault) {
    e.preventDefault();
  }

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser)) {
    return;
  }
  if (currentUser.role !== "builder" && currentUser.role !== "professional") {
    return;
  }

  var reqIdInput = document.getElementById("quote-request-id-input");
  var amountInput = document.getElementById("quote-amount-input");
  var timelineInput = document.getElementById("quote-timeline-input");
  var descInput = document.getElementById("quote-description-input");
  var notesInput = document.getElementById("quote-notes-input");
  var errorBanner = document.getElementById("quote-form-error");

  function showQuoteError(msg) {
    if (errorBanner) {
      errorBanner.textContent = msg;
      errorBanner.classList.remove("hidden");
    }
  }

  var requestId = reqIdInput ? reqIdInput.value.trim() : "";
  var allRequests = CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);
  var selectedRequest = null;
  for (var i = 0; i < allRequests.length; i++) {
    if (allRequests[i] && allRequests[i].id === requestId) {
      selectedRequest = allRequests[i];
      break;
    }
  }

  if (!selectedRequest || selectedRequest.providerId !== currentUser.id || selectedRequest.status !== "accepted") {
    showQuoteError("Invalid or unauthorized request selection.");
    return;
  }

  var amountVal = amountInput ? amountInput.value.trim() : "";
  var timelineVal = timelineInput ? timelineInput.value.trim() : "";
  var descVal = descInput ? descInput.value.trim() : "";
  var notesVal = notesInput ? notesInput.value.trim() : "";

  if (!amountVal) {
    showQuoteError("Please enter a quote amount.");
    if (amountInput) amountInput.focus();
    return;
  }
  var parsedAmount = Number(amountVal);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    showQuoteError("Please enter a valid quote amount greater than 0.");
    if (amountInput) amountInput.focus();
    return;
  }

  if (!timelineVal) {
    showQuoteError("Please enter an estimated timeline.");
    if (timelineInput) timelineInput.focus();
    return;
  }

  if (!descVal) {
    showQuoteError("Please describe the proposed scope.");
    if (descInput) descInput.focus();
    return;
  }
  if (descVal.length < 20) {
    showQuoteError("Proposal details must contain at least 20 characters.");
    if (descInput) descInput.focus();
    return;
  }

  var quotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
  var isDuplicate = quotes.some(function (q) {
    return q && q.requestId === selectedRequest.id && q.providerId === currentUser.id;
  });

  if (isDuplicate) {
    showQuoteError("A quote has already been created for this request.");
    return;
  }

  var randomNum = Math.floor(Math.random() * 100000);
  var newQuote = {
    id: "quote_" + Date.now() + "_" + randomNum,
    requestId: selectedRequest.id,
    homeownerId: selectedRequest.homeownerId,
    homeownerName: selectedRequest.homeownerName,
    providerId: currentUser.id,
    providerName: currentUser.name,
    providerRole: currentUser.role,
    title: selectedRequest.title,
    projectType: selectedRequest.projectType,
    location: selectedRequest.location,
    budget: selectedRequest.budget,
    amount: Number(parsedAmount),
    timeline: timelineVal,
    description: descVal,
    notes: notesVal,
    status: "sent",
    createdAt: new Date().toISOString()
  };

  quotes.push(newQuote);
  CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, quotes);

  CRAFTIQUE.closeQuoteModal();

  CRAFTIQUE.renderProviderQuotes();
  if (currentUser.role === "builder") {
    CRAFTIQUE.renderBuilderRequestPipeline();
  } else if (currentUser.role === "professional") {
    CRAFTIQUE.renderProfessionalRequestPipeline();
  }
};

CRAFTIQUE.initializeQuoteManagement = function () {
  var quoteModal = document.getElementById("quote-modal");
  var quoteForm = document.getElementById("quote-creation-form");

  if (quoteModal) {
    quoteModal.addEventListener("click", function (e) {
      if (e.target === quoteModal || e.target.closest('button[data-action="close-quote-modal"]')) {
        CRAFTIQUE.closeQuoteModal();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !quoteModal.classList.contains("hidden")) {
        CRAFTIQUE.closeQuoteModal();
      }
    });
  }

  if (quoteForm) {
    quoteForm.addEventListener("submit", CRAFTIQUE.handleQuoteSubmit);
  }

  var quoteSection = document.getElementById("quote-overview") || document.getElementById("quote-activity");
  if (quoteSection) {
    CRAFTIQUE.renderProviderQuotes();
  }
};

CRAFTIQUE.getHomeownerQuotes = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser) || currentUser.role !== "homeowner") {
    return [];
  }
  var allQuotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
  return allQuotes.filter(function (q) {
    return q && q.homeownerId === currentUser.id;
  });
};

CRAFTIQUE.renderHomeownerQuotes = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser) || currentUser.role !== "homeowner") {
    return;
  }

  var grid = document.getElementById("homeowner-quotes-grid");
  var emptyState = document.getElementById("homeowner-quotes-empty");
  var countTitle = document.getElementById("homeowner-quote-count-title");
  var statReceived = document.getElementById("stat-homeowner-received-quotes");

  var myQuotes = CRAFTIQUE.getHomeownerQuotes();

  var receivedQuotesCount = myQuotes.filter(function (q) {
    return q && q.status === "sent";
  }).length;

  if (statReceived) {
    statReceived.textContent = receivedQuotesCount < 10 ? "0" + receivedQuotesCount : String(receivedQuotesCount);
  }

  if (countTitle) {
    countTitle.textContent = "Received Quotes (" + myQuotes.length + ")";
  }

  if (typeof CRAFTIQUE.renderHomeownerProjects === "function") {
    CRAFTIQUE.renderHomeownerProjects();
  }

  if (!grid) {
    return;
  }

  var sortedQuotes = myQuotes.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  if (sortedQuotes.length === 0) {
    grid.innerHTML = "";
    grid.classList.add("hidden");
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  grid.classList.remove("hidden");
  if (emptyState) emptyState.classList.add("hidden");

  var html = "";
  for (var i = 0; i < sortedQuotes.length; i++) {
    var quote = sortedQuotes[i];
    var formattedAmount = Number(quote.amount || 0).toLocaleString("en-IN");
    var shortId = quote.id ? ("EST-" + quote.id.slice(-4).toUpperCase()) : "EST-0000";
    var providerRoleLabel = quote.providerRole ? (quote.providerRole.charAt(0).toUpperCase() + quote.providerRole.slice(1)) : "Provider";

    var statusLabel = "SENT";
    var badgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold";
    var cardBorderClass = "border-l-emerald-500";
    var dateLabel = "Received: " + CRAFTIQUE.formatDate(quote.createdAt);

    if (quote.status === "accepted") {
      statusLabel = "QUOTE ACCEPTED";
      badgeClass = "bg-emerald-100 text-emerald-900 border-emerald-300 font-bold";
      cardBorderClass = "border-l-emerald-600";
      dateLabel = "Accepted: " + CRAFTIQUE.formatDate(quote.decidedAt || quote.createdAt);
    } else if (quote.status === "declined") {
      statusLabel = "QUOTE DECLINED";
      badgeClass = "bg-rose-50 text-rose-800 border-rose-300 font-bold";
      cardBorderClass = "border-l-rose-400";
      dateLabel = "Declined: " + CRAFTIQUE.formatDate(quote.decidedAt || quote.createdAt);
    }

    html +=
      '<div class="geo-card p-6 flex flex-col justify-between space-y-4 border-l-4 ' + cardBorderClass + '">' +
      '  <div class="space-y-3">' +
      '    <div class="flex items-center justify-between">' +
      '      <span class="px-2 py-0.5 border text-[10px] uppercase tracking-wider ' + badgeClass + '">' +
      '        ' + statusLabel +
      '      </span>' +
      '      <span class="text-[10px] font-mono text-slate-400">' + shortId + '</span>' +
      '    </div>' +
      '    <div>' +
      '      <span class="text-[10px] text-slate-400 uppercase font-bold block">Assigned Provider</span>' +
      '      <h4 class="font-display text-base font-bold text-slate-900">' + (quote.providerName || "Provider") + '</h4>' +
      '      <div class="flex items-center gap-2 mt-1">' +
      '        <span class="text-[10px] font-mono font-semibold uppercase px-1.5 py-0.5 bg-slate-100 text-slate-700">' + providerRoleLabel + '</span>' +
      '        <span class="text-xs text-slate-600 block truncate">Project: ' + (quote.title || "Untitled Project") + '</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="p-3 bg-slate-50 border border-slate-200 space-y-1">' +
      '      <div class="flex items-center justify-between text-[11px]">' +
      '        <span class="text-[10px] text-slate-400 uppercase font-bold block">Quoted Amount</span>' +
      '        <span class="text-slate-600 font-medium">Timeline: <strong class="text-slate-800">' + (quote.timeline || "N/A") + '</strong></span>' +
      '      </div>' +
      '      <span class="font-display text-2xl font-black text-slate-900 block">₹' + formattedAmount + '</span>' +
      '    </div>' +
      '    <p class="text-xs text-slate-600 leading-relaxed line-clamp-2">' +
      '      ' + (quote.description || "Detailed commercial proposal and scope outline.") +
      '    </p>' +
      '  </div>' +
      '  <div class="pt-3 border-t border-slate-100 flex items-center justify-between">' +
      '    <span class="text-[10px] text-slate-400 font-medium">' + dateLabel + '</span>' +
      '    <button type="button" data-action="view-quote-details" data-quote-id="' + quote.id + '" class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-500/40 shadow-[2px_2px_0px_rgba(245,158,11,1)] transition-all cursor-pointer">' +
      '      View Quote Details' +
      '    </button>' +
      '  </div>' +
      '</div>';
  }

  grid.innerHTML = html;
};

CRAFTIQUE.updateQuoteDecision = function (quoteId, decision) {
  if (decision !== "accepted" && decision !== "declined") {
    return { success: false, message: "Invalid quote decision." };
  }

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser)) {
    return { success: false, message: "Unauthorized session. Please log in." };
  }

  if (currentUser.role !== "homeowner") {
    return { success: false, message: "Only homeowners are authorized to make quote decisions." };
  }

  if (!quoteId) {
    return { success: false, message: "Quote identifier is missing." };
  }

  var quotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
  var targetIndex = -1;
  for (var i = 0; i < quotes.length; i++) {
    if (quotes[i] && quotes[i].id === quoteId) {
      targetIndex = i;
      break;
    }
  }

  if (targetIndex === -1) {
    return { success: false, message: "Quote not found in records." };
  }

  var targetQuote = quotes[targetIndex];

  if (targetQuote.homeownerId !== currentUser.id) {
    return { success: false, message: "Access denied. You do not own this quote." };
  }

  if (targetQuote.status !== "sent") {
    return {
      success: false,
      message: "This quote has already been " + targetQuote.status + " and cannot be modified."
    };
  }

  targetQuote.status = decision;
  targetQuote.decidedAt = new Date().toISOString();

  CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, quotes);

  var createdProject = null;

  if (decision === "accepted") {
    var projects = CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []);
    var isDuplicate = projects.some(function (p) {
      return p && p.quoteId === targetQuote.id;
    });

    if (!isDuplicate) {
      var randomNum = Math.floor(1000 + Math.random() * 9000);
      createdProject = {
        id: "project_" + Date.now() + "_" + randomNum,
        requestId: targetQuote.requestId,
        quoteId: targetQuote.id,

        homeownerId: targetQuote.homeownerId,
        homeownerName: targetQuote.homeownerName,

        providerId: targetQuote.providerId,
        providerName: targetQuote.providerName,
        providerRole: targetQuote.providerRole,

        title: targetQuote.title,
        projectType: targetQuote.projectType,
        location: targetQuote.location,
        budget: targetQuote.amount,

        timeline: targetQuote.timeline,
        scope: targetQuote.description,
        notes: targetQuote.notes || "",

        status: "active",
        createdAt: new Date().toISOString()
      };
      projects.push(createdProject);
      CRAFTIQUE.setData(CRAFTIQUE.keys.PROJECTS, projects);
    }

    if (typeof CRAFTIQUE.renderHomeownerProjects === "function") {
      CRAFTIQUE.renderHomeownerProjects();
    }

    return {
      success: true,
      message: "Quote accepted. Your project has been created.",
      quote: targetQuote,
      project: createdProject
    };
  }

  return {
    success: true,
    message: "Quote declined successfully.",
    quote: targetQuote
  };
};

CRAFTIQUE.openHomeownerQuoteDetails = function (quoteId, keepFeedback) {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser) || currentUser.role !== "homeowner") {
    return;
  }

  if (!quoteId) {
    return;
  }

  var allQuotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
  var selectedQuote = null;
  for (var i = 0; i < allQuotes.length; i++) {
    if (allQuotes[i] && allQuotes[i].id === quoteId) {
      selectedQuote = allQuotes[i];
      break;
    }
  }

  if (!selectedQuote || selectedQuote.homeownerId !== currentUser.id) {
    return;
  }

  var modal = document.getElementById("quote-detail-modal");
  var idEl = document.getElementById("quote-detail-id");
  var dateLabelEl = document.getElementById("quote-detail-date-label");
  var dateEl = document.getElementById("quote-detail-date");
  var statusEl = document.getElementById("quote-detail-status");
  var titleEl = document.getElementById("quote-detail-title");
  var typeEl = document.getElementById("quote-detail-type");
  var locEl = document.getElementById("quote-detail-location");
  var budgetEl = document.getElementById("quote-detail-budget");
  var providerNameEl = document.getElementById("quote-detail-provider-name");
  var providerRoleEl = document.getElementById("quote-detail-provider-role");
  var amountEl = document.getElementById("quote-detail-amount");
  var timelineEl = document.getElementById("quote-detail-timeline");
  var descEl = document.getElementById("quote-detail-description");
  var notesEl = document.getElementById("quote-detail-notes");

  var confirmBox = document.getElementById("quote-confirmation-box");
  var feedbackBox = document.getElementById("quote-decision-feedback");
  var actionsPending = document.getElementById("quote-actions-pending");
  var actionsFinal = document.getElementById("quote-actions-final");
  var finalBadgeText = document.getElementById("quote-final-badge-text");
  var decisionBadge = document.getElementById("quote-decision-badge");

  if (!keepFeedback && feedbackBox) {
    feedbackBox.classList.add("hidden");
  }

  if (confirmBox) {
    confirmBox.classList.add("hidden");
  }

  if (modal) {
    modal.setAttribute("data-active-quote-id", selectedQuote.id);
    modal.removeAttribute("data-pending-decision");
  }

  var formattedAmount = Number(selectedQuote.amount || 0).toLocaleString("en-IN");
  var shortId = selectedQuote.id ? ("EST-" + selectedQuote.id.slice(-4).toUpperCase()) : "EST-0000";
  var providerRoleLabel = selectedQuote.providerRole ? (selectedQuote.providerRole.charAt(0).toUpperCase() + selectedQuote.providerRole.slice(1)) : "Provider";

  if (idEl) idEl.textContent = shortId;
  if (titleEl) titleEl.textContent = selectedQuote.title || "Untitled Project";
  if (typeEl) typeEl.textContent = selectedQuote.projectType || "General";
  if (locEl) locEl.textContent = selectedQuote.location || "Site Location";
  if (budgetEl) budgetEl.textContent = selectedQuote.budget || "N/A";
  if (providerNameEl) providerNameEl.textContent = selectedQuote.providerName || "Assigned Provider";
  if (providerRoleEl) providerRoleEl.textContent = providerRoleLabel;
  if (amountEl) amountEl.textContent = "₹" + formattedAmount;
  if (timelineEl) timelineEl.textContent = selectedQuote.timeline || "N/A";
  if (descEl) descEl.textContent = selectedQuote.description || "No proposal description provided.";
  if (notesEl) {
    if (selectedQuote.notes && selectedQuote.notes.trim()) {
      notesEl.textContent = selectedQuote.notes;
    } else {
      notesEl.textContent = "No additional notes provided.";
    }
  }

  if (selectedQuote.status === "accepted") {
    if (dateLabelEl) dateLabelEl.textContent = "Date Decided:";
    if (dateEl) dateEl.textContent = CRAFTIQUE.formatDate(selectedQuote.decidedAt || selectedQuote.createdAt);
    if (statusEl) {
      statusEl.textContent = "Accepted";
      statusEl.className = "px-2 py-0.5 bg-emerald-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider";
    }

    if (actionsPending) actionsPending.classList.add("hidden");
    if (actionsFinal) actionsFinal.classList.remove("hidden");
    if (finalBadgeText) {
      finalBadgeText.textContent = "QUOTE ACCEPTED";
      finalBadgeText.className = "text-xs font-bold uppercase tracking-wider px-3 py-1.5 bg-emerald-100 text-emerald-900 border border-emerald-300";
    }
    if (decisionBadge) {
      decisionBadge.textContent = "Accepted";
      decisionBadge.className = "px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-300";
    }
  } else if (selectedQuote.status === "declined") {
    if (dateLabelEl) dateLabelEl.textContent = "Date Decided:";
    if (dateEl) dateEl.textContent = CRAFTIQUE.formatDate(selectedQuote.decidedAt || selectedQuote.createdAt);
    if (statusEl) {
      statusEl.textContent = "Declined";
      statusEl.className = "px-2 py-0.5 bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wider";
    }

    if (actionsPending) actionsPending.classList.add("hidden");
    if (actionsFinal) actionsFinal.classList.remove("hidden");
    if (finalBadgeText) {
      finalBadgeText.textContent = "QUOTE DECLINED";
      finalBadgeText.className = "text-xs font-bold uppercase tracking-wider px-3 py-1.5 bg-rose-100 text-rose-900 border border-rose-300";
    }
    if (decisionBadge) {
      decisionBadge.textContent = "Declined";
      decisionBadge.className = "px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-rose-100 text-rose-900 border border-rose-300";
    }
  } else {

    if (dateLabelEl) dateLabelEl.textContent = "Date Sent:";
    if (dateEl) dateEl.textContent = CRAFTIQUE.formatDate(selectedQuote.createdAt);
    if (statusEl) {
      statusEl.textContent = "Sent";
      statusEl.className = "px-2 py-0.5 bg-emerald-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider";
    }

    if (actionsPending) actionsPending.classList.remove("hidden");
    if (actionsFinal) actionsFinal.classList.add("hidden");
    if (decisionBadge) {
      decisionBadge.textContent = "Awaiting Decision";
      decisionBadge.className = "px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300";
    }
  }

  if (modal) {
    modal.classList.remove("hidden");
  }
};

CRAFTIQUE.closeHomeownerQuoteDetails = function () {
  var modal = document.getElementById("quote-detail-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.removeAttribute("data-active-quote-id");
    modal.removeAttribute("data-pending-decision");
  }
};

CRAFTIQUE.initializeHomeownerQuoteManagement = function () {
  var quotesContainer = document.getElementById("homeowner-quotes-container");
  var quoteDetailModal = document.getElementById("quote-detail-modal");

  if (quotesContainer) {
    quotesContainer.addEventListener("click", function (e) {
      var target = e.target;
      var viewBtn = target.closest('button[data-action="view-quote-details"]');
      if (viewBtn) {
        if (e && e.preventDefault) e.preventDefault();
        var qId = viewBtn.getAttribute("data-quote-id");
        if (qId) {
          CRAFTIQUE.openHomeownerQuoteDetails(qId, false);
        }
      }
    });
  }

  if (quoteDetailModal) {
    quoteDetailModal.addEventListener("click", function (e) {
      var target = e.target;

      if (target === quoteDetailModal || target.closest('button[data-action="close-quote-detail-modal"]')) {
        CRAFTIQUE.closeHomeownerQuoteDetails();
        return;
      }

      if (target.closest('button[data-action="dismiss-quote-feedback"]')) {
        var fb = document.getElementById("quote-decision-feedback");
        if (fb) fb.classList.add("hidden");
        return;
      }

      if (target.closest('button[data-action="initiate-accept-quote"]')) {
        var confirmBox = document.getElementById("quote-confirmation-box");
        var confirmTitle = document.getElementById("quote-confirmation-title");
        var confirmMsg = document.getElementById("quote-confirmation-message");
        var confirmSubmitBtn = document.getElementById("quote-confirm-submit-btn");
        var actionsPending = document.getElementById("quote-actions-pending");

        if (confirmBox && confirmMsg && confirmSubmitBtn) {
          if (confirmTitle) confirmTitle.textContent = "Confirm Quote Acceptance";
          confirmMsg.textContent = "Accept this quote? This decision will be shared with the provider.";
          confirmSubmitBtn.textContent = "Confirm Acceptance";
          confirmSubmitBtn.className = "px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer";

          quoteDetailModal.setAttribute("data-pending-decision", "accepted");
          confirmBox.classList.remove("hidden");
          if (actionsPending) actionsPending.classList.add("hidden");
        }
        return;
      }

      if (target.closest('button[data-action="initiate-decline-quote"]')) {
        var confirmBoxDecline = document.getElementById("quote-confirmation-box");
        var confirmTitleDecline = document.getElementById("quote-confirmation-title");
        var confirmMsgDecline = document.getElementById("quote-confirmation-message");
        var confirmSubmitBtnDecline = document.getElementById("quote-confirm-submit-btn");
        var actionsPendingDecline = document.getElementById("quote-actions-pending");

        if (confirmBoxDecline && confirmMsgDecline && confirmSubmitBtnDecline) {
          if (confirmTitleDecline) confirmTitleDecline.textContent = "Confirm Quote Decline";
          confirmMsgDecline.textContent = "Decline this quote? This decision cannot be changed later.";
          confirmSubmitBtnDecline.textContent = "Confirm Decline";
          confirmSubmitBtnDecline.className = "px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer";

          quoteDetailModal.setAttribute("data-pending-decision", "declined");
          confirmBoxDecline.classList.remove("hidden");
          if (actionsPendingDecline) actionsPendingDecline.classList.add("hidden");
        }
        return;
      }

      if (target.closest('button[data-action="cancel-quote-decision"]')) {
        var cancelConfirmBox = document.getElementById("quote-confirmation-box");
        var restoreActionsPending = document.getElementById("quote-actions-pending");

        if (cancelConfirmBox) {
          cancelConfirmBox.classList.add("hidden");
        }
        quoteDetailModal.removeAttribute("data-pending-decision");

        var activeQuoteId = quoteDetailModal.getAttribute("data-active-quote-id");
        var allQuotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []);
        var currentQuote = null;
        for (var i = 0; i < allQuotes.length; i++) {
          if (allQuotes[i] && allQuotes[i].id === activeQuoteId) {
            currentQuote = allQuotes[i];
            break;
          }
        }

        if (currentQuote && currentQuote.status === "sent" && restoreActionsPending) {
          restoreActionsPending.classList.remove("hidden");
        }
        return;
      }

      if (target.closest('button[data-action="confirm-quote-decision"]')) {
        var quoteId = quoteDetailModal.getAttribute("data-active-quote-id");
        var decision = quoteDetailModal.getAttribute("data-pending-decision");

        var result = CRAFTIQUE.updateQuoteDecision(quoteId, decision);

        var feedbackBoxResult = document.getElementById("quote-decision-feedback");
        var feedbackTextResult = document.getElementById("quote-decision-feedback-text");
        var confirmBoxFinal = document.getElementById("quote-confirmation-box");

        if (confirmBoxFinal) {
          confirmBoxFinal.classList.add("hidden");
        }
        quoteDetailModal.removeAttribute("data-pending-decision");

        if (feedbackBoxResult && feedbackTextResult) {
          feedbackTextResult.textContent = result.message;
          if (result.success) {
            feedbackBoxResult.className = "p-3.5 border text-xs font-semibold flex items-center justify-between gap-2 bg-emerald-50 text-emerald-900 border-emerald-300";
          } else {
            feedbackBoxResult.className = "p-3.5 border text-xs font-semibold flex items-center justify-between gap-2 bg-rose-50 text-rose-900 border-rose-300";
          }
          feedbackBoxResult.classList.remove("hidden");
        }

        CRAFTIQUE.renderHomeownerQuotes();

        if (result.success && quoteId) {
          CRAFTIQUE.openHomeownerQuoteDetails(quoteId, true);
        }
        return;
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !quoteDetailModal.classList.contains("hidden")) {
        CRAFTIQUE.closeHomeownerQuoteDetails();
      }
    });
  }

  var quoteSection = document.getElementById("quote-preview");
  if (quoteSection) {
    CRAFTIQUE.renderHomeownerQuotes();
  }
};

CRAFTIQUE.getHomeownerProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return [];
  }
  var allProjects = CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []);
  return allProjects.filter(function (p) {
    return p && p.homeownerId === currentUser.id;
  });
};

CRAFTIQUE.getProviderProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return [];
  }
  var allProjects = CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []);
  return allProjects.filter(function (p) {
    return p && p.providerId === currentUser.id;
  });
};

CRAFTIQUE.renderHomeownerProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || currentUser.role !== "homeowner") {
    return;
  }

  var myProjects = CRAFTIQUE.getHomeownerProjects();
  var activeProjects = myProjects.filter(function (p) {
    return p && p.status === "active";
  });

  var sortedActive = activeProjects.slice().sort(function (a, b) {
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  var statActive = document.getElementById("stat-homeowner-active-projects");
  var statActiveSub = document.getElementById("stat-homeowner-active-projects-sub");
  var insightTitle = document.getElementById("homeowner-project-insight-title");
  var insightLocation = document.getElementById("homeowner-project-insight-location");
  var insightStage = document.getElementById("homeowner-project-insight-stage");

  if (statActive) {
    statActive.textContent = sortedActive.length < 10 ? "0" + sortedActive.length : String(sortedActive.length);
  }

  if (statActiveSub) {
    if (sortedActive.length > 0) {
      statActiveSub.textContent = sortedActive[0].title || "Active construction";
    } else {
      statActiveSub.textContent = "No active projects";
    }
  }

  if (insightTitle && insightLocation && insightStage) {
    if (sortedActive.length > 0) {
      var latest = sortedActive[0];
      insightTitle.textContent = latest.title || "Untitled Project";
      insightLocation.textContent = "Location: " + (latest.location || "On-site");
      insightStage.textContent = "Stage: Active Execution";
    } else {
      insightTitle.textContent = "No active projects";
      insightLocation.textContent = "Location: Direct Dispatch";
      insightStage.textContent = "Stage: In Planning";
    }
  }
};

CRAFTIQUE.renderProviderProjects = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return;
  }

  var myProjects = CRAFTIQUE.getProviderProjects();
  var activeProjects = myProjects.filter(function (p) {
    return p && p.status === "active";
  });

  var statBuilder = document.getElementById("stat-builder-active-projects");
  var statBuilderSub = document.getElementById("stat-builder-active-projects-sub");
  var statPro = document.getElementById("stat-pro-active-projects");
  var statProSub = document.getElementById("stat-pro-active-projects-sub");

  if (statBuilder) {
    statBuilder.textContent = activeProjects.length < 10 ? "0" + activeProjects.length : String(activeProjects.length);
  }
  if (statBuilderSub && activeProjects.length > 0) {
    statBuilderSub.textContent = activeProjects[0].title || "On-site construction";
  }

  if (statPro) {
    statPro.textContent = activeProjects.length < 10 ? "0" + activeProjects.length : String(activeProjects.length);
  }
  if (statProSub && activeProjects.length > 0) {
    statProSub.textContent = activeProjects[0].title || "Design commissions";
  }
};

CRAFTIQUE.initApp = function () {

  CRAFTIQUE.protectPortal();

  CRAFTIQUE.initializeExploreAuthState();

  CRAFTIQUE.initializeSignupPage();
  CRAFTIQUE.initializeLoginPage();

  CRAFTIQUE.initializeExplorePage();

  CRAFTIQUE.initializeProviderPipelines();

  CRAFTIQUE.initializeHomeownerRequests();

  CRAFTIQUE.initializeQuoteManagement();

  CRAFTIQUE.initializeHomeownerQuoteManagement();

  CRAFTIQUE.renderHomeownerProjects();
  CRAFTIQUE.renderProviderProjects();

  CRAFTIQUE.initializeLogoutHandlers();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", CRAFTIQUE.initApp);
} else {
  CRAFTIQUE.initApp();
}
