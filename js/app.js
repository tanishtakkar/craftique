import './ui.js';
import './auth.js';
import './requests.js';
import './quotes.js';
import './projects.js';
import { mountReactIslands } from '../src/islands/mountIslands.jsx';

var CRAFTIQUE = window.CRAFTIQUE = window.CRAFTIQUE || {};

CRAFTIQUE.initApp = async function () {
  if (typeof CRAFTIQUE.guardExploreAccess === "function" && !CRAFTIQUE.guardExploreAccess()) {
    return;
  }

  CRAFTIQUE.protectPortal();

  CRAFTIQUE.initializeExploreAuthState();

  CRAFTIQUE.initializeSignupPage();
  CRAFTIQUE.initializeLoginPage();

  await CRAFTIQUE.initializeExplorePage();

  await CRAFTIQUE.initializeProviderPipelines();

  await CRAFTIQUE.initializeHomeownerRequests();

  await CRAFTIQUE.initializeQuoteManagement();

  await CRAFTIQUE.initializeHomeownerQuoteManagement();

  mountReactIslands();

  if (typeof CRAFTIQUE.initializeWorkspaceControls === "function") {
    CRAFTIQUE.initializeWorkspaceControls();
  }

  CRAFTIQUE.initializeLogoutHandlers();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", CRAFTIQUE.initApp);
} else {
  CRAFTIQUE.initApp();
}

export var initApp = CRAFTIQUE.initApp;
export default CRAFTIQUE;
