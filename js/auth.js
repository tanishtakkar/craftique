import './ui.js';
import { loginUser, registerUser, verifyEmailToken, resendVerificationEmail, DEMO_USERS } from '../src/services/authService.js';

var CRAFTIQUE = window.CRAFTIQUE = window.CRAFTIQUE || {};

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
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 block";
  } else if (type === "warning") {
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 block";
  } else {
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 block";
  }
};

CRAFTIQUE.handleSignup = async function (event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  CRAFTIQUE.showSignupFeedback("", "");

  var nameInput = document.getElementById("signup-name");
  var emailInput = document.getElementById("signup-email");
  var passwordInput = document.getElementById("signup-password");
  var confirmPasswordInput = document.getElementById("signup-confirm-password");
  var termsCheckbox = document.getElementById("signup-terms");
  var submitBtn = document.getElementById("btn-submit-signup");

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

  if (submitBtn) {
    submitBtn.disabled = true;
  }

  try {
    var registeredUser = await registerUser({
      name: name,
      email: email,
      password: password,
      confirmPassword: confirmPassword,
      role: role,
      termsAccepted: termsAccepted
    });

    var users = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
    var exists = users.some(function (u) {
      return u && u.email && u.email.toLowerCase() === registeredUser.email.toLowerCase();
    });
    if (!exists) {
      users.push({
        id: registeredUser.id,
        name: registeredUser.name,
        email: registeredUser.email,
        role: registeredUser.role,
        location: registeredUser.location || "Chandigarh",
        verified: true,
        createdAt: new Date().toISOString()
      });
      CRAFTIQUE.setData(CRAFTIQUE.keys.USERS, users);
    }

    if (registeredUser.requiresVerification || !registeredUser.token) {
      var verificationMsg = registeredUser.message || "Please check your email to verify your account.";
      var deliverySent = registeredUser.emailDelivery && registeredUser.emailDelivery.sent;
      CRAFTIQUE.showSignupFeedback(verificationMsg, deliverySent ? "success" : "warning");
      if (submitBtn) {
        submitBtn.disabled = false;
      }
      return;
    }

    CRAFTIQUE.setCurrentUser(registeredUser, false);
    CRAFTIQUE.showSignupFeedback("Account registered and authenticated. Opening your workspace...", "success");

    window.setTimeout(function () {
      CRAFTIQUE.redirectByRole(registeredUser.role);
    }, 900);
  } catch (err) {
    CRAFTIQUE.showSignupFeedback(err.message || "Unable to complete registration.", "error");
    if (submitBtn) {
      submitBtn.disabled = false;
    }
  }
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
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 block";
  } else if (type === "warning") {
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 block";
  } else {
    feedbackEl.className = "p-3.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 block";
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

  var initials = CRAFTIQUE.escapeHtml(CRAFTIQUE.getInitials(currentUser.name));
  var safeName = CRAFTIQUE.escapeHtml(currentUser.name);

  authContainer.innerHTML =
    '<div class="flex items-center gap-3">' +
      '<div class="hidden sm:flex items-center gap-2 pr-2 border-r border-white/10">' +
        '<div class="w-7 h-7 rounded-full bg-[#c8a46a] text-[#121518] font-editorial font-bold text-[10px] flex items-center justify-center border border-[#e0c08a]/60">' +
          initials +
        '</div>' +
        '<span class="text-xs text-[#f1ede5] font-medium truncate max-w-[120px]">' + safeName + '</span>' +
      '</div>' +
      '<a href="' + workspacePath + '" class="btn-arch-primary text-xs px-4 py-2 rounded-full shadow-lg uppercase font-mono tracking-wider inline-flex items-center gap-1.5">' +
        '<span>' + workspaceLabel + '</span>' +
        '<span class="text-[10px]">→</span>' +
      '</a>' +
      '<button type="button" id="btn-explore-logout" data-action="logout" class="text-xs font-mono uppercase tracking-wider text-[#a9a7a1] hover:text-rose-400 px-3 py-2 transition-colors cursor-pointer">' +
        'Logout' +
      '</button>' +
    '</div>';

  var logoutBtn = document.getElementById("btn-explore-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", CRAFTIQUE.handleLogout);
  }

  if (currentUser.role === "builder" || currentUser.role === "professional") {
    var exploreLinks = document.querySelectorAll('a[href$="explore.html"], a[href*="/explore.html"]');
    for (var eIdx = 0; eIdx < exploreLinks.length; eIdx++) {
      var link = exploreLinks[eIdx];
      if (link.id === "nav-explore" || link.closest("nav") || link.closest("footer")) {
        link.remove();
      } else {
        link.setAttribute("href", workspacePath);
        if (link.id === "hero-primary-cta" || link.id === "cta-explore-btn" || link.id === "btn-about-explore") {
          link.textContent = "Open " + workspaceLabel;
        }
      }
    }
  }
};

CRAFTIQUE.guardExploreAccess = function () {
  var isExplorePage = Boolean(document.getElementById("provider-directory")) ||
    (typeof window !== "undefined" && window.location && window.location.pathname.indexOf("explore.html") !== -1);
  if (!isExplorePage) {
    return true;
  }

  var currentUser = CRAFTIQUE.getCurrentUser();
  if (currentUser && (currentUser.role === "builder" || currentUser.role === "professional")) {
    if (typeof CRAFTIQUE.purgeCompetitorProviderCache === "function") {
      CRAFTIQUE.purgeCompetitorProviderCache();
    }
    window.location.replace(CRAFTIQUE.getPortalPathByRole(currentUser.role, false));
    return false;
  }
  return true;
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

CRAFTIQUE.handleLogin = async function (event) {
  if (event && event.preventDefault) {
    event.preventDefault();
  }

  CRAFTIQUE.showLoginFeedback("", "");

  var emailInput = document.getElementById("login-email");
  var passwordInput = document.getElementById("login-password");
  var rememberInput = document.getElementById("login-remember");
  var submitBtn = document.getElementById("btn-submit-login");

  var rawEmail = emailInput ? emailInput.value.trim() : "";
  var email = rawEmail.toLowerCase();
  var password = passwordInput ? passwordInput.value.trim() : "";
  var rememberDevice = rememberInput ? rememberInput.checked : false;

  var selectedRole = "";
  var roleRadios = document.getElementsByName("login_role");
  for (var i = 0; i < roleRadios.length; i++) {
    if (roleRadios[i].checked) {
      selectedRole = roleRadios[i].value;
      break;
    }
  }

  if (!selectedRole) {
    var knownDemo = DEMO_USERS.find(function (u) {
      return u.email.toLowerCase() === email;
    });
    if (knownDemo) {
      selectedRole = knownDemo.role;
    } else {
      selectedRole = "homeowner";
    }
  }

  if (submitBtn) {
    submitBtn.disabled = true;
  }

  try {
    var authenticatedUser;
    try {
      authenticatedUser = await loginUser({
        email: email,
        password: password,
        role: selectedRole
      });
    } catch (firstErr) {
      var roleMatch = firstErr && firstErr.message && firstErr.message.match(/Account is registered as (homeowner|builder|professional), but attempted login as/i);
      if (roleMatch && !CRAFTIQUE._roleManuallySelected) {
        var detectedRole = roleMatch[1].toLowerCase();
        for (var k = 0; k < roleRadios.length; k++) {
          roleRadios[k].checked = (roleRadios[k].value === detectedRole);
        }
        authenticatedUser = await loginUser({
          email: email,
          password: password,
          role: detectedRole
        });
      } else {
        throw firstErr;
      }
    }

    CRAFTIQUE.setCurrentUser(authenticatedUser, rememberDevice);

    var modeNote = authenticatedUser.isDemoFallback ? " (Controlled Demo Mode)" : "";
    CRAFTIQUE.showLoginFeedback("Login successful" + modeNote + ". Opening your workspace...", "success");

    window.setTimeout(function () {
      CRAFTIQUE.redirectByRole(authenticatedUser.role);
    }, 700);
  } catch (err) {
    var errMsg = err.message || "Invalid email address or password.";
    CRAFTIQUE.showLoginFeedback(errMsg, "error");
    if (errMsg.toLowerCase().indexOf("verify your email") !== -1) {
      var feedbackEl = document.getElementById("login-feedback");
      if (feedbackEl) {
        var resendBtn = document.createElement("button");
        resendBtn.type = "button";
        resendBtn.className = "mt-2 inline-block underline text-[#c8a46a] hover:text-[#e0c08a] text-xs font-semibold cursor-pointer";
        resendBtn.textContent = "Resend verification email";
        resendBtn.addEventListener("click", async function () {
          resendBtn.disabled = true;
          resendBtn.textContent = "Sending verification link...";
          try {
            var res = await resendVerificationEmail(email);
            CRAFTIQUE.showLoginFeedback(res.message || "Please check your email to verify your account.", "success");
          } catch (resendErr) {
            CRAFTIQUE.showLoginFeedback(resendErr.message || "Unable to resend verification email.", "error");
          }
        });
        feedbackEl.appendChild(document.createElement("br"));
        feedbackEl.appendChild(resendBtn);
      }
    }
    if (submitBtn) {
      submitBtn.disabled = false;
    }
  }
};

CRAFTIQUE.syncRoleRadioByEmail = function (rawEmail) {
  if (!rawEmail) return;
  var email = rawEmail.trim().toLowerCase();
  var matchedRole = "";

  var knownDemo = DEMO_USERS.find(function (u) {
    return u.email.toLowerCase() === email;
  });
  if (knownDemo) {
    matchedRole = knownDemo.role;
  } else if (email === "apex@craftique.demo" || email === "northline@craftique.demo" || email === "urbanframe@craftique.demo") {
    matchedRole = "builder";
  } else if (email === "maya@craftique.demo" || email === "arjun@craftique.demo" || email === "rohan@craftique.demo") {
    matchedRole = "professional";
  } else {
    var storedUsers = CRAFTIQUE.getData(CRAFTIQUE.keys.USERS, []);
    var stored = storedUsers.find(function (u) {
      return u && u.email && u.email.toLowerCase() === email;
    });
    if (stored && stored.role) {
      matchedRole = stored.role;
    }
  }

  if (matchedRole) {
    var roleRadios = document.getElementsByName("login_role");
    for (var i = 0; i < roleRadios.length; i++) {
      roleRadios[i].checked = (roleRadios[i].value === matchedRole);
    }
  }
};

CRAFTIQUE.initializeLoginPage = function () {
  var loginForm = document.getElementById("login-form");
  if (!loginForm) {
    return;
  }
  CRAFTIQUE._roleManuallySelected = false;
  loginForm.addEventListener("submit", CRAFTIQUE.handleLogin);

  try {
    var params = new URLSearchParams(window.location.search || "");
    var verifyToken = params.get("verify_token");
    if (verifyToken) {
      CRAFTIQUE.showLoginFeedback("Verifying your email address...", "success");
      verifyEmailToken(verifyToken)
        .then(function (res) {
          CRAFTIQUE.showLoginFeedback(res.message || "Your email has been verified successfully.", "success");
        })
        .catch(function (err) {
          CRAFTIQUE.showLoginFeedback(err.message || "This verification link has expired. Request a new one.", "error");
        })
        .finally(function () {
          if (window.history && window.history.replaceState) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        });
    }
  } catch (urlErr) {
    console.warn("[AUTH] Could not parse verification query parameters:", urlErr);
  }

  var roleRadios = document.getElementsByName("login_role");
  for (var r = 0; r < roleRadios.length; r++) {
    roleRadios[r].addEventListener("change", function () {
      CRAFTIQUE._roleManuallySelected = true;
    });
  }

  var emailInput = document.getElementById("login-email");
  if (emailInput) {
    emailInput.addEventListener("input", function () {
      if (!CRAFTIQUE._roleManuallySelected) {
        CRAFTIQUE.syncRoleRadioByEmail(emailInput.value);
      }
    });
  }

  var demoButtons = document.querySelectorAll("button[data-demo-email]");
  for (var i = 0; i < demoButtons.length; i++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        var demoEmail = btn.getAttribute("data-demo-email") || "";
        var demoPass = btn.getAttribute("data-demo-pass") || "";
        var demoRole = btn.getAttribute("data-demo-role") || "homeowner";

        var emailEl = document.getElementById("login-email");
        var passwordEl = document.getElementById("login-password");
        if (emailEl) emailEl.value = demoEmail;
        if (passwordEl) passwordEl.value = demoPass;

        var radios = document.getElementsByName("login_role");
        for (var j = 0; j < radios.length; j++) {
          radios[j].checked = (radios[j].value === demoRole);
        }
        CRAFTIQUE._roleManuallySelected = true;

        CRAFTIQUE.showLoginFeedback("Demo credentials populated for " + demoRole.toUpperCase() + ". Click LOGIN TO CRAFTIQUE to proceed.", "success");
      });
    })(demoButtons[i]);
  }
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

export var generateUserId = CRAFTIQUE.generateUserId;
export var showSignupFeedback = CRAFTIQUE.showSignupFeedback;
export var handleSignup = CRAFTIQUE.handleSignup;
export var initializeSignupPage = CRAFTIQUE.initializeSignupPage;
export var showLoginFeedback = CRAFTIQUE.showLoginFeedback;
export var getPortalPathByRole = CRAFTIQUE.getPortalPathByRole;
export var redirectByRole = CRAFTIQUE.redirectByRole;
export var isValidSessionUser = CRAFTIQUE.isValidSessionUser;
export var initializeExploreAuthState = CRAFTIQUE.initializeExploreAuthState;
export var updatePublicAuthUI = CRAFTIQUE.updatePublicAuthUI;
export var protectPortal = CRAFTIQUE.protectPortal;
export var handleLogin = CRAFTIQUE.handleLogin;
export var initializeLoginPage = CRAFTIQUE.initializeLoginPage;
export var handleLogout = CRAFTIQUE.handleLogout;
export var initializeLogoutHandlers = CRAFTIQUE.initializeLogoutHandlers;

export default CRAFTIQUE;
