import { apiRequest } from "@/lib/api";

export interface AvailabilityRule {
  id: number;
  start_date: string;
  end_date: string;
  weekdays: string[];
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  break_start_time: string | null;
  break_end_time: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AvailabilityRulePayload {
  start_date: string;
  end_date: string;
  weekdays: string[];
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  break_start_time: string | null;
  break_end_time: string | null;
}

export interface SlotGenerationResult {
  availability_rule_id: number;
  slots_created: number;
  old_slots_deactivated: number;
  occupied_slots_preserved: number;
  holiday_dates_skipped: number;
}

export function getAvailabilityRules() {
  return apiRequest<AvailabilityRule[]>("/availability-rules/admin");
}

export function createAvailabilityRule(data: AvailabilityRulePayload) {
  return apiRequest<AvailabilityRule>("/availability-rules/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAvailabilityRule(id: number, data: Partial<AvailabilityRulePayload>) {
  return apiRequest<AvailabilityRule>(`/availability-rules/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function updateAvailabilityRuleStatus(id: number, is_active: boolean) {
  return apiRequest<AvailabilityRule>(`/availability-rules/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ is_active }),
  });
}

export function generateSlotsForRule(ruleId: number) {
  return apiRequest<SlotGenerationResult>(`/availability-slots/generate/${ruleId}`, {
    method: "POST",
  });
}
