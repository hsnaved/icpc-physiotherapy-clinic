
import { apiRequest } from "@/lib/api";

export interface PainCondition {
  id: number;
  name: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface PainConditionPayload {
  name: string;
  display_order: number;
}

// Get all conditions (admin)
export function getAdminPainConditions() {
  return apiRequest<PainCondition[]>("/pain-conditions/admin");
}

// Get active conditions (customer booking form)
export function getActivePainConditions() {
  return apiRequest<PainCondition[]>("/pain-conditions/");
}

// Add a condition
export function createPainCondition(data: PainConditionPayload) {
  return apiRequest<PainCondition>("/pain-conditions/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Edit a condition
export function updatePainCondition(
  id: number,
  data: Partial<PainConditionPayload>
) {
  return apiRequest<PainCondition>(`/pain-conditions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// Activate / deactivate
export function updatePainConditionStatus(
  id: number,
  is_active: boolean
) {
  return apiRequest<PainCondition>(`/pain-conditions/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ is_active }),
  });
}

// Delete a condition
export function deletePainCondition(id: number) {
  return apiRequest<void>(`/pain-conditions/${id}`, {
    method: "DELETE",
  });
}
