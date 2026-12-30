import { apiRequest } from "@/lib/api";

export type SlotStatus = "AVAILABLE" | "PENDING" | "BOOKED" | "BLOCKED";

export interface AvailabilitySlot {
  id: number;
  availability_rule_id: number;
  start_at: string;
  end_at: string;
  status: SlotStatus;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PainCondition {
  id: number;
  name: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type BookingStatus =
  | "PENDING"
  | "BOOKED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export interface CustomerBooking {
  id: number;
  patient_id: number;
  patient_icpc_id: number;
  patient_name: string;
  patient_phone: string;
  patient_email: string | null;
  slot_id: number;
  appointment_start: string;
  appointment_end: string;
  pain_condition_id: number;
  pain_condition_name: string;
  other_pain_description: string | null;
  referral_doctor: string | null;
  notes: string | null;
  status: BookingStatus;
  admin_notes: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingListResponse {
  items: CustomerBooking[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface BookingSummary {
  upcoming: number;
  completed: number;
  cancelled: number;
}

export interface PatientProfile {
  patient_icpc_id: number;
  full_name: string;
  email: string | null;
  phone: string;
  age: number;
  gender: string;
}

export async function getAvailableSlots(date: string) {
  return apiRequest<AvailabilitySlot[]>(`/availability-slots/available/${date}`);
}

export async function getActivePainConditions() {
  return apiRequest<PainCondition[]>("/pain-conditions/");
}

export async function getMyPatientProfile() {
  return apiRequest<PatientProfile>("/patients/me");
}

export async function updateMyPatientProfile(data: {
  phone: string;
  age: number;
  gender: "male" | "female";
}) {
  return apiRequest<PatientProfile>("/patients/me", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function createCustomerBooking(data: {
  slot_id: number;
  pain_condition_id: number;
  other_pain_description?: string;
  referral_doctor?: string;
  notes?: string;
}) {
  return apiRequest<CustomerBooking>("/bookings/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMyBookings(category: "all" | "upcoming" | "completed" | "cancelled" = "all") {
  return apiRequest<BookingListResponse>(`/bookings/my?category=${category}&page=1&page_size=100`);
}

export async function getMyBookingSummary() {
  return apiRequest<BookingSummary>("/bookings/my/summary");
}

export async function cancelMyBooking(bookingId: number, cancellationReason?: string) {
  return apiRequest<CustomerBooking>(`/bookings/${bookingId}/cancel`, {
    method: "PATCH",
    body: JSON.stringify({ cancellation_reason: cancellationReason || null }),
  });
}
