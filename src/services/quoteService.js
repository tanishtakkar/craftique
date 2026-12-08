import { apiClient, normalizeApiError } from "./apiClient.js";


export const ALLOWED_QUOTE_TRANSITIONS = ["accepted", "rejected", "withdrawn"];

export async function fetchQuotes(requestId = null) {
  try {
    const params = {};
    if (requestId) params.requestId = requestId;

    const response = await apiClient.get("/quotes", { params });
    if (response.data?.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    const normalized = normalizeApiError(error);
    const message = error.response?.data?.error || normalized.message;
    console.warn("[QUOTE SERVICE] Could not retrieve quotes:", message);
    throw new Error(message);
  }
}

export async function submitQuote(quoteData) {
  const { requestId, amount, title } = quoteData;

  if (!requestId) {
    throw new Error("Target service request ID is required to issue a quotation.");
  }
  const numericAmount = Number(amount);
  if (isNaN(numericAmount) || numericAmount <= 0) {
    throw new Error("Quoted amount must be a positive numeric value.");
  }

  try {
    const response = await apiClient.post("/quotes", {
      ...quoteData,
      title: title?.trim() || "Commercial Quotation",
      amount: numericAmount
    });

    if (response.data?.data) {
      return response.data.data;
    }
    throw new Error("Invalid quotation creation response from server.");
  } catch (error) {
    const normalized = normalizeApiError(error);
    const message = error.response?.data?.error || normalized.message;
    console.warn("[QUOTE SERVICE] Failed to submit quotation:", message);
    throw new Error(message);
  }
}

export async function updateQuoteStatus(quoteId, status) {
  if (!quoteId) {
    throw new Error("Quotation ID is required.");
  }
  if (!ALLOWED_QUOTE_TRANSITIONS.includes(status)) {
    throw new Error(`Invalid quotation status: "${status}". Permitted actions: ${ALLOWED_QUOTE_TRANSITIONS.join(", ")}`);
  }

  try {
    const response = await apiClient.put(`/quotes/${quoteId}`, { status });
    if (response.data?.data) {
      return response.data.data;
    }
    throw new Error("Invalid quotation update response from server.");
  } catch (error) {
    const normalized = normalizeApiError(error);
    const message = error.response?.data?.error || normalized.message;
    console.warn(`[QUOTE SERVICE] Failed to update quote ${quoteId} to ${status}:`, message);
    throw new Error(message);
  }
}
