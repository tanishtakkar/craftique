import './ui.js';
import './auth.js';
import './requests.js';
import { fetchQuotes, submitQuote, updateQuoteStatus } from '../src/services/quoteService.js';

var CRAFTIQUE = window.CRAFTIQUE = window.CRAFTIQUE || {};

CRAFTIQUE.quotesCache = [];
CRAFTIQUE._pendingQuoteActions = new Set();

function escQ(v) {
  return typeof CRAFTIQUE.escapeHtml === "function" ? CRAFTIQUE.escapeHtml(v) : String(v || "");
}

function normalizeQuoteRecord(q) {
  if (!q) return null;
  var rawId = q.id || (q._id ? String(q._id) : "");
  var rawReqId = q.requestId ? String(q.requestId) : "";
  var rawStatus = (q.status || "sent").toLowerCase();
  var uiStatus = rawStatus === "rejected" ? "declined" : rawStatus;
  return {
    id: rawId,
    _id: rawId,
    requestId: rawReqId,
    homeownerId: q.homeownerId || "",
    homeownerName: q.homeownerName || "Homeowner",
    providerId: q.providerId || "",
    providerName: q.providerName || "Provider",
    providerRole: q.providerRole || "builder",
    title: q.title || "Commercial Quotation",
    projectType: q.projectType || "General Construction",
    location: q.location || "Chandigarh",
    budget: q.budget || "N/A",
    amount: Number(q.amount || 0),
    timeline: q.timeline || "3 Months",
    description: q.description || "",
    notes: q.notes || "",
    status: uiStatus,
    backendStatus: rawStatus,
    createdAt: q.createdAt || new Date().toISOString(),
    decidedAt: q.decidedAt || q.updatedAt || q.createdAt
  };
}

CRAFTIQUE.syncQuotesFromBackend = async function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser) return [];

  try {
    if (currentUser.token) {
      var remoteQuotes = await fetchQuotes();
      var normalizedRemote = remoteQuotes.map(normalizeQuoteRecord).filter(Boolean);
      CRAFTIQUE.quotesCache = normalizedRemote;
      CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, normalizedRemote);
      return normalizedRemote;
    }
  } catch (err) {
    console.warn("Quote sync fallback:", err.message);
  }

  var fallback = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []).map(normalizeQuoteRecord).filter(Boolean);
  CRAFTIQUE.quotesCache = fallback;
  return fallback;
};

CRAFTIQUE.getProviderQuotes = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return [];
  }
  var allQuotes = (CRAFTIQUE.quotesCache && CRAFTIQUE.quotesCache.length > 0)
    ? CRAFTIQUE.quotesCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []).map(normalizeQuoteRecord).filter(Boolean);

  return allQuotes.filter(function (q) {
    return q && String(q.providerId) === String(currentUser.id);
  });
};

CRAFTIQUE.withdrawProviderQuote = async function (quoteId) {
  if (!quoteId) return;
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || (currentUser.role !== "builder" && currentUser.role !== "professional")) {
    return;
  }

  var actionKey = "withdraw:" + quoteId;
  if (CRAFTIQUE._pendingQuoteActions.has(actionKey)) return;
  CRAFTIQUE._pendingQuoteActions.add(actionKey);

  try {
    if (currentUser.token && !String(quoteId).startsWith("quote_")) {
      await updateQuoteStatus(quoteId, "withdrawn");
    }
  } catch (err) {
    CRAFTIQUE._pendingQuoteActions.delete(actionKey);
    CRAFTIQUE.showToast(err.message || "Unable to withdraw quote.", "error");
    return;
  }

  var quotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []).map(normalizeQuoteRecord).filter(Boolean);
  for (var i = 0; i < quotes.length; i++) {
    if (String(quotes[i].id) === String(quoteId)) {
      quotes[i].status = "withdrawn";
      quotes[i].backendStatus = "withdrawn";
      quotes[i].decidedAt = new Date().toISOString();
    }
  }
  CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, quotes);
  CRAFTIQUE.quotesCache = quotes;
  CRAFTIQUE._pendingQuoteActions.delete(actionKey);

  CRAFTIQUE.renderProviderQuotes();
  if (currentUser.role === "builder" && typeof CRAFTIQUE.renderBuilderRequestPipeline === "function") {
    CRAFTIQUE.renderBuilderRequestPipeline();
  } else if (currentUser.role === "professional" && typeof CRAFTIQUE.renderProfessionalRequestPipeline === "function") {
    CRAFTIQUE.renderProfessionalRequestPipeline();
  }
  CRAFTIQUE.showToast("Quote withdrawn.", "success");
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
    var shortId = quote.id ? ("EST-" + String(quote.id).slice(-4).toUpperCase()) : "EST-0000";

    var statusLabel = "SENT";
    var badgeClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    var footerStatusText = "AWAITING DECISION";
    var footerStatusClass = "text-amber-400 font-mono uppercase";
    var cardBorderClass = "border-white/10";
    var withdrawBtnHtml =
      '<button type="button" data-action="withdraw-quote" data-quote-id="' + quote.id + '" class="px-2.5 py-1 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[9px] font-mono uppercase cursor-pointer">Withdraw</button>';

    if (quote.status === "accepted") {
      statusLabel = "QUOTE ACCEPTED";
      badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold";
      footerStatusText = "PROJECT INITIALIZED";
      footerStatusClass = "text-emerald-400 font-mono font-bold uppercase";
      cardBorderClass = "border-emerald-500/40";
      withdrawBtnHtml = "";
    } else if (quote.status === "declined" || quote.status === "rejected") {
      statusLabel = "QUOTE DECLINED";
      badgeClass = "bg-rose-500/10 text-rose-400 border-rose-500/30 font-bold";
      footerStatusText = "QUOTE DECLINED";
      footerStatusClass = "text-rose-400 font-mono uppercase";
      cardBorderClass = "border-rose-500/30";
      withdrawBtnHtml = "";
    } else if (quote.status === "withdrawn") {
      statusLabel = "WITHDRAWN";
      badgeClass = "bg-white/5 text-[#a9a7a1] border-white/10";
      footerStatusText = "WITHDRAWN BY YOU";
      footerStatusClass = "text-[#a9a7a1] font-mono uppercase";
      cardBorderClass = "border-white/5 opacity-75";
      withdrawBtnHtml = "";
    }

    html +=
      '<div class="p-5 rounded-2xl bg-[#121518] border ' + cardBorderClass + ' flex flex-col justify-between space-y-3">' +
      '  <div class="space-y-2.5">' +
      '    <div class="flex items-center justify-between">' +
      '      <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-mono uppercase tracking-wider ' + badgeClass + '">' +
      '        ' + escQ(statusLabel) +
      '      </span>' +
      '      <span class="text-[10px] font-mono text-[#a9a7a1]">' + escQ(shortId) + '</span>' +
      '    </div>' +
      '    <div>' +
      '      <h4 class="font-editorial text-lg font-normal text-[#f1ede5]">' + escQ(quote.title || "Project Quote") + '</h4>' +
      '      <span class="text-[11px] text-[#a9a7a1] font-light block">Client: ' + escQ(quote.homeownerName || "Homeowner") + '</span>' +
      '    </div>' +
      '    <div class="pt-1">' +
      '      <span class="text-[10px] text-[#a9a7a1] uppercase font-mono block">' + (isBuilder ? "Total Estimate" : "Estimated Fee") + '</span>' +
      '      <span class="font-editorial text-2xl font-light text-[#c8a46a]">₹' + escQ(formattedAmount) + '</span>' +
      '    </div>' +
      '    <div class="text-[11px] text-[#a9a7a1] font-light">' +
      '      <span>Timeline:</span> <span class="font-medium text-[#f1ede5]">' + escQ(quote.timeline || "N/A") + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="pt-3 border-t border-white/10 text-[10px] text-[#a9a7a1] flex items-center justify-between gap-2">' +
      '    <span>Sent: ' + escQ(CRAFTIQUE.formatDate(quote.createdAt)) + '</span>' +
      '    <div class="flex items-center gap-2">' +
      '      <span class="' + footerStatusClass + '">' + escQ(footerStatusText) + '</span>' +
      withdrawBtnHtml +
      '    </div>' +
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

  var allRequests = (CRAFTIQUE.requestsCache && CRAFTIQUE.requestsCache.length > 0)
    ? CRAFTIQUE.requestsCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);

  var selectedRequest = null;
  for (var i = 0; i < allRequests.length; i++) {
    if (allRequests[i] && String(allRequests[i].id) === String(requestId)) {
      selectedRequest = allRequests[i];
      break;
    }
  }

  if (!selectedRequest) {
    return;
  }

  var quotes = CRAFTIQUE.getProviderQuotes();
  var isDuplicate = quotes.some(function (q) {
    return q && String(q.requestId) === String(selectedRequest.id) && q.providerId === currentUser.id && q.status !== "withdrawn";
  });
  if (isDuplicate) {
    CRAFTIQUE.showToast("A quote has already been sent for this request.", "warning");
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
  if (typeEl) typeEl.textContent = selectedRequest.projectType || selectedRequest.serviceType || "General";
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

CRAFTIQUE.handleQuoteSubmit = async function (e) {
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
  var submitBtn = document.getElementById("btn-submit-quote");

  function showQuoteError(msg) {
    if (errorBanner) {
      errorBanner.textContent = msg;
      errorBanner.classList.remove("hidden");
    }
  }

  var requestId = reqIdInput ? reqIdInput.value.trim() : "";
  var allRequests = (CRAFTIQUE.requestsCache && CRAFTIQUE.requestsCache.length > 0)
    ? CRAFTIQUE.requestsCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.REQUESTS, []);

  var selectedRequest = null;
  for (var i = 0; i < allRequests.length; i++) {
    if (allRequests[i] && String(allRequests[i].id) === String(requestId)) {
      selectedRequest = allRequests[i];
      break;
    }
  }

  if (!selectedRequest) {
    showQuoteError("Invalid request selection.");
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

  if (!descVal || descVal.length < 20) {
    showQuoteError("Proposal details must contain at least 20 characters.");
    if (descInput) descInput.focus();
    return;
  }

  var quotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []).map(normalizeQuoteRecord).filter(Boolean);
  var isDuplicate = quotes.some(function (q) {
    return q && String(q.requestId) === String(selectedRequest.id) && q.providerId === currentUser.id && q.status !== "withdrawn";
  });

  if (isDuplicate) {
    showQuoteError("A quote has already been created for this request.");
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  var createdQuote = null;
  var payload = {
    requestId: selectedRequest.id,
    homeownerId: selectedRequest.homeownerId || selectedRequest.createdBy || "homeowner_01",
    homeownerName: selectedRequest.homeownerName || selectedRequest.creatorName || "Homeowner",
    title: selectedRequest.title,
    projectType: selectedRequest.projectType || selectedRequest.serviceType || "General Construction",
    location: selectedRequest.location || "Chandigarh",
    budget: selectedRequest.budget || "N/A",
    amount: Number(parsedAmount),
    timeline: timelineVal,
    description: descVal,
    notes: notesVal
  };

  try {
    if (currentUser.token && !String(selectedRequest.id).startsWith("request_")) {
      var remoteQuote = await submitQuote(payload);
      createdQuote = normalizeQuoteRecord(Object.assign({}, payload, remoteQuote));
    } else if (currentUser.isDemoFallback || String(selectedRequest.id).startsWith("request_")) {
      var randomNum = Math.floor(Math.random() * 100000);
      createdQuote = normalizeQuoteRecord(Object.assign({}, payload, {
        id: "quote_" + Date.now() + "_" + randomNum,
        providerId: currentUser.id,
        providerName: currentUser.name,
        providerRole: currentUser.role,
        status: "sent",
        createdAt: new Date().toISOString()
      }));
    } else {
      throw new Error("Authentication session required to submit quote.");
    }
  } catch (err) {
    showQuoteError(err.message || "Failed to submit quotation.");
    if (submitBtn) submitBtn.disabled = false;
    return;
  }

  if (submitBtn) submitBtn.disabled = false;

  if (createdQuote) {
    quotes.unshift(createdQuote);
    CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, quotes);
    CRAFTIQUE.quotesCache = quotes;
  }

  CRAFTIQUE.closeQuoteModal();
  CRAFTIQUE.showToast("Commercial quotation dispatched to homeowner.", "success");

  CRAFTIQUE.renderProviderQuotes();
  if (currentUser.role === "builder" && typeof CRAFTIQUE.renderBuilderRequestPipeline === "function") {
    CRAFTIQUE.renderBuilderRequestPipeline();
  } else if (currentUser.role === "professional" && typeof CRAFTIQUE.renderProfessionalRequestPipeline === "function") {
    CRAFTIQUE.renderProfessionalRequestPipeline();
  }
};

CRAFTIQUE.initializeQuoteManagement = async function () {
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
    await CRAFTIQUE.syncQuotesFromBackend();
    CRAFTIQUE.renderProviderQuotes();

    quoteSection.addEventListener("click", function (e) {
      var withdrawBtn = e.target.closest('button[data-action="withdraw-quote"]');
      if (withdrawBtn) {
        var qId = withdrawBtn.getAttribute("data-quote-id");
        if (qId) CRAFTIQUE.withdrawProviderQuote(qId);
      }
    });
  }
};

CRAFTIQUE.getHomeownerQuotes = function () {
  var currentUser = CRAFTIQUE.getCurrentUser();
  if (!currentUser || !CRAFTIQUE.isValidSessionUser(currentUser) || currentUser.role !== "homeowner") {
    return [];
  }
  var allQuotes = (CRAFTIQUE.quotesCache && CRAFTIQUE.quotesCache.length > 0)
    ? CRAFTIQUE.quotesCache
    : CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []).map(normalizeQuoteRecord).filter(Boolean);

  return allQuotes.filter(function (q) {
    if (!q) return false;
    return String(q.homeownerId) === String(currentUser.id);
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
    var shortId = quote.id ? ("EST-" + String(quote.id).slice(-4).toUpperCase()) : "EST-0000";
    var providerRoleLabel = quote.providerRole ? (quote.providerRole.charAt(0).toUpperCase() + quote.providerRole.slice(1)) : "Provider";

    var statusLabel = "SENT";
    var badgeClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-bold";
    var cardBorderClass = "border-white/10 hover:border-[#c8a46a]/40";
    var dateLabel = "Received: " + CRAFTIQUE.formatDate(quote.createdAt);

    if (quote.status === "accepted") {
      statusLabel = "QUOTE ACCEPTED";
      badgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold";
      cardBorderClass = "border-emerald-500/40";
      dateLabel = "Accepted: " + CRAFTIQUE.formatDate(quote.decidedAt || quote.createdAt);
    } else if (quote.status === "declined" || quote.status === "rejected") {
      statusLabel = "QUOTE DECLINED";
      badgeClass = "bg-rose-500/10 text-rose-400 border-rose-500/30 font-bold";
      cardBorderClass = "border-rose-500/30";
      dateLabel = "Declined: " + CRAFTIQUE.formatDate(quote.decidedAt || quote.createdAt);
    } else if (quote.status === "withdrawn") {
      statusLabel = "WITHDRAWN";
      badgeClass = "bg-white/5 text-[#a9a7a1] border-white/10";
      cardBorderClass = "border-white/5 opacity-70";
      dateLabel = "Withdrawn: " + CRAFTIQUE.formatDate(quote.decidedAt || quote.createdAt);
    }

    html +=
      '<div class="p-6 rounded-2xl bg-[#121518] border ' + cardBorderClass + ' flex flex-col justify-between space-y-4 transition-all">' +
      '  <div class="space-y-3">' +
      '    <div class="flex items-center justify-between">' +
      '      <span class="px-2.5 py-0.5 rounded-full border text-[10px] font-mono uppercase tracking-wider ' + badgeClass + '">' +
      '        ' + escQ(statusLabel) +
      '      </span>' +
      '      <span class="text-[10px] font-mono text-[#a9a7a1]">' + escQ(shortId) + '</span>' +
      '    </div>' +
      '    <div>' +
      '      <span class="text-[10px] text-[#a9a7a1] font-mono uppercase block">Assigned Provider</span>' +
      '      <h4 class="font-editorial text-xl font-normal text-[#f1ede5]">' + escQ(quote.providerName || "Provider") + '</h4>' +
      '      <div class="flex items-center gap-2 mt-1">' +
      '        <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#20252b] text-[#c8a46a] border border-[#c8a46a]/30">' + escQ(providerRoleLabel) + '</span>' +
      '        <span class="text-xs text-[#a9a7a1] font-light block truncate">Project: ' + escQ(quote.title || "Untitled Project") + '</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="p-3.5 rounded-xl bg-[#171b20] border border-white/10 space-y-1">' +
      '      <div class="flex items-center justify-between text-[11px]">' +
      '        <span class="text-[10px] text-[#a9a7a1] font-mono uppercase block">Quoted Amount</span>' +
      '        <span class="text-[#a9a7a1] font-light">Timeline: <strong class="text-[#f1ede5]">' + escQ(quote.timeline || "N/A") + '</strong></span>' +
      '      </div>' +
      '      <span class="font-editorial text-2xl font-light text-[#c8a46a] block">₹' + escQ(formattedAmount) + '</span>' +
      '    </div>' +
      '    <p class="text-xs text-[#a9a7a1] font-light leading-relaxed line-clamp-2">' +
      '      ' + escQ(quote.description || "Detailed commercial proposal and scope outline.") +
      '    </p>' +
      '  </div>' +
      '  <div class="pt-3 border-t border-white/10 flex items-center justify-between">' +
      '    <span class="text-[10px] text-[#a9a7a1] font-mono">' + escQ(dateLabel) + '</span>' +
      '    <button type="button" data-action="view-quote-details" data-quote-id="' + escQ(quote.id) + '" class="btn-arch-outline rounded-full px-4 py-2 text-xs font-mono uppercase tracking-wider cursor-pointer">' +
      '      Review Proposal →' +
      '    </button>' +
      '  </div>' +
      '</div>';
  }

  grid.innerHTML = html;
};

CRAFTIQUE.updateQuoteDecision = async function (quoteId, decision) {
  if (decision !== "accepted" && decision !== "declined" && decision !== "rejected") {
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

  var quotes = CRAFTIQUE.getData(CRAFTIQUE.keys.QUOTES, []).map(normalizeQuoteRecord).filter(Boolean);
  var targetIndex = -1;
  for (var i = 0; i < quotes.length; i++) {
    if (quotes[i] && String(quotes[i].id) === String(quoteId)) {
      targetIndex = i;
      break;
    }
  }

  if (targetIndex === -1 && CRAFTIQUE.quotesCache.length > 0) {
    quotes = CRAFTIQUE.quotesCache.slice();
    for (var j = 0; j < quotes.length; j++) {
      if (quotes[j] && String(quotes[j].id) === String(quoteId)) {
        targetIndex = j;
        break;
      }
    }
  }

  if (targetIndex === -1) {
    return { success: false, message: "Quote not found in records." };
  }

  var targetQuote = quotes[targetIndex];
  if (targetQuote.status !== "sent") {
    return {
      success: false,
      message: "This quote has already been " + targetQuote.status + " and cannot be modified."
    };
  }

  var backendDecision = (decision === "declined" || decision === "rejected") ? "rejected" : "accepted";
  var uiDecision = backendDecision === "rejected" ? "declined" : "accepted";

  var actionKey = "decide:" + quoteId;
  if (CRAFTIQUE._pendingQuoteActions.has(actionKey)) {
    return { success: false, message: "Decision already in progress." };
  }
  CRAFTIQUE._pendingQuoteActions.add(actionKey);

  try {
    if (currentUser.token && !String(quoteId).startsWith("quote_")) {
      await updateQuoteStatus(quoteId, backendDecision);
    }
  } catch (err) {
    CRAFTIQUE._pendingQuoteActions.delete(actionKey);
    return {
      success: false,
      message: err.message || "Failed to update quote decision on server."
    };
  }
  CRAFTIQUE._pendingQuoteActions.delete(actionKey);

  targetQuote.status = uiDecision;
  targetQuote.backendStatus = backendDecision;
  targetQuote.decidedAt = new Date().toISOString();

  quotes[targetIndex] = targetQuote;
  CRAFTIQUE.setData(CRAFTIQUE.keys.QUOTES, quotes);
  CRAFTIQUE.quotesCache = quotes;

  var createdProject = null;

  if (uiDecision === "accepted") {
    if (typeof CRAFTIQUE.syncProjectsFromBackend === "function") {
      await CRAFTIQUE.syncProjectsFromBackend();
    }

    var projects = CRAFTIQUE.getData(CRAFTIQUE.keys.PROJECTS, []);
    var isDuplicate = projects.some(function (p) {
      return p && String(p.quoteId) === String(targetQuote.id);
    });

    if (!isDuplicate) {
      var randomNum = Math.floor(1000 + Math.random() * 9000);
      createdProject = {
        id: "project_" + Date.now() + "_" + randomNum,
        requestId: targetQuote.requestId,
        quoteId: targetQuote.id,
        homeownerId: targetQuote.homeownerId || currentUser.id,
        homeownerName: targetQuote.homeownerName || currentUser.name,
        providerId: targetQuote.providerId,
        providerName: targetQuote.providerName,
        providerRole: targetQuote.providerRole,
        title: targetQuote.title,
        projectType: targetQuote.projectType,
        location: targetQuote.location || "Chandigarh",
        budget: targetQuote.amount,
        timeline: targetQuote.timeline,
        scope: targetQuote.description,
        notes: targetQuote.notes || "",
        stage: "Inception",
        status: "active",
        createdAt: new Date().toISOString()
      };
      projects.unshift(createdProject);
      CRAFTIQUE.setData(CRAFTIQUE.keys.PROJECTS, projects);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("craftique:projects-updated"));
    }

    return {
      success: true,
      message: "Quote accepted. Your project has been initialized at stage: Inception.",
      quote: targetQuote,
      project: createdProject
    };
  }

  return {
    success: true,
    message: "Quote declined.",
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

  var allQuotes = CRAFTIQUE.getHomeownerQuotes();
  var selectedQuote = null;
  for (var i = 0; i < allQuotes.length; i++) {
    if (allQuotes[i] && String(allQuotes[i].id) === String(quoteId)) {
      selectedQuote = allQuotes[i];
      break;
    }
  }

  if (!selectedQuote) {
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
  var shortId = selectedQuote.id ? ("EST-" + String(selectedQuote.id).slice(-4).toUpperCase()) : "EST-0000";
  var providerRoleLabel = selectedQuote.providerRole ? (selectedQuote.providerRole.charAt(0).toUpperCase() + selectedQuote.providerRole.slice(1)) : "Provider";

  if (idEl) idEl.textContent = shortId;
  if (titleEl) titleEl.textContent = selectedQuote.title || "Untitled Project";
  if (typeEl) typeEl.textContent = selectedQuote.projectType || "General Construction";
  if (locEl) locEl.textContent = selectedQuote.location || "Chandigarh";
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
      statusEl.className = "px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider";
    }

    if (actionsPending) actionsPending.classList.add("hidden");
    if (actionsFinal) actionsFinal.classList.remove("hidden");
    if (finalBadgeText) {
      finalBadgeText.textContent = "QUOTE ACCEPTED • PROJECT ACTIVE";
      finalBadgeText.className = "text-xs font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
    }
    if (decisionBadge) {
      decisionBadge.textContent = "Accepted";
      decisionBadge.className = "px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
    }
  } else if (selectedQuote.status === "declined" || selectedQuote.status === "rejected" || selectedQuote.status === "withdrawn") {
    if (dateLabelEl) dateLabelEl.textContent = "Date Closed:";
    if (dateEl) dateEl.textContent = CRAFTIQUE.formatDate(selectedQuote.decidedAt || selectedQuote.createdAt);
    var isWithdrawn = selectedQuote.status === "withdrawn";
    if (statusEl) {
      statusEl.textContent = isWithdrawn ? "Withdrawn" : "Declined";
      statusEl.className = "px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-wider";
    }

    if (actionsPending) actionsPending.classList.add("hidden");
    if (actionsFinal) actionsFinal.classList.remove("hidden");
    if (finalBadgeText) {
      finalBadgeText.textContent = isWithdrawn ? "QUOTE WITHDRAWN" : "QUOTE DECLINED";
      finalBadgeText.className = "text-xs font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40";
    }
    if (decisionBadge) {
      decisionBadge.textContent = isWithdrawn ? "Withdrawn" : "Declined";
      decisionBadge.className = "px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40";
    }
  } else {
    if (dateLabelEl) dateLabelEl.textContent = "Date Sent:";
    if (dateEl) dateEl.textContent = CRAFTIQUE.formatDate(selectedQuote.createdAt);
    if (statusEl) {
      statusEl.textContent = "Sent";
      statusEl.className = "px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-wider";
    }

    if (actionsPending) actionsPending.classList.remove("hidden");
    if (actionsFinal) actionsFinal.classList.add("hidden");
    if (decisionBadge) {
      decisionBadge.textContent = "Awaiting Decision";
      decisionBadge.className = "px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30";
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

CRAFTIQUE.initializeHomeownerQuoteManagement = async function () {
  var quotesContainer = document.getElementById("homeowner-quotes-container");
  var quoteDetailModal = document.getElementById("quote-detail-modal");

  if (!quotesContainer && !quoteDetailModal) return;

  await CRAFTIQUE.syncQuotesFromBackend();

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
    quoteDetailModal.addEventListener("click", async function (e) {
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
          confirmMsg.textContent = "Accept this quote? This will automatically initialize an active construction project at stage Inception.";
          confirmSubmitBtn.textContent = "Confirm Acceptance";
          confirmSubmitBtn.className = "btn-arch-primary rounded-full text-xs px-5 py-2 cursor-pointer";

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
          confirmMsgDecline.textContent = "Decline this quote? Closed quotes cannot be reopened.";
          confirmSubmitBtnDecline.textContent = "Confirm Decline";
          confirmSubmitBtnDecline.className = "px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer";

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
        var allQuotes = CRAFTIQUE.getHomeownerQuotes();
        var currentQuote = null;
        for (var i = 0; i < allQuotes.length; i++) {
          if (allQuotes[i] && String(allQuotes[i].id) === String(activeQuoteId)) {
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

        var result = await CRAFTIQUE.updateQuoteDecision(quoteId, decision);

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
            feedbackBoxResult.className = "p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
          } else {
            feedbackBoxResult.className = "p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 bg-rose-500/15 text-rose-300 border-rose-500/30";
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

export var getProviderQuotes = CRAFTIQUE.getProviderQuotes;
export var renderProviderQuotes = CRAFTIQUE.renderProviderQuotes;
export var openQuoteModal = CRAFTIQUE.openQuoteModal;
export var closeQuoteModal = CRAFTIQUE.closeQuoteModal;
export var handleQuoteSubmit = CRAFTIQUE.handleQuoteSubmit;
export var initializeQuoteManagement = CRAFTIQUE.initializeQuoteManagement;
export var getHomeownerQuotes = CRAFTIQUE.getHomeownerQuotes;
export var renderHomeownerQuotes = CRAFTIQUE.renderHomeownerQuotes;
export var updateQuoteDecision = CRAFTIQUE.updateQuoteDecision;
export var openHomeownerQuoteDetails = CRAFTIQUE.openHomeownerQuoteDetails;
export var closeHomeownerQuoteDetails = CRAFTIQUE.closeHomeownerQuoteDetails;
export var initializeHomeownerQuoteManagement = CRAFTIQUE.initializeHomeownerQuoteManagement;
export var syncQuotesFromBackend = CRAFTIQUE.syncQuotesFromBackend;

export default CRAFTIQUE;
