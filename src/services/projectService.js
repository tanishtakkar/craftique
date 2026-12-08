import { apiClient, normalizeApiError } from "./apiClient.js";


export const ALLOWED_STAGES = [
  "Inception",
  "Civil Foundation",
  "Structural Framing",
  "MEP Installation",
  "Finishing",
  "Handover"
];

export async function fetchProjects() {
  try {
    const response = await apiClient.get("/projects");
    if (response.data?.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    const normalized = normalizeApiError(error);
    const message = error.response?.data?.error || normalized.message;
    console.warn("[PROJECT SERVICE] Could not retrieve projects:", message);
    throw new Error(message);
  }
}

export async function updateProjectStage(projectId, stage) {
  if (!projectId) {
    throw new Error("Project ID is required.");
  }
  if (!ALLOWED_STAGES.includes(stage)) {
    throw new Error(`Invalid project stage: "${stage}". Permitted stages: ${ALLOWED_STAGES.join(", ")}`);
  }

  try {
    const response = await apiClient.put(`/projects/${projectId}/stage`, { stage });
    if (response.data?.data) {
      return response.data.data;
    }
    throw new Error("Invalid project stage update response from server.");
  } catch (error) {
    const normalized = normalizeApiError(error);
    const message = error.response?.data?.error || normalized.message;
    console.warn(`[PROJECT SERVICE] Failed to update project ${projectId} to stage ${stage}:`, message);
    throw new Error(message);
  }
}
