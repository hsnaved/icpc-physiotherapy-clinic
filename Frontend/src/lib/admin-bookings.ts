
import { apiRequest } from "@/lib/api";

export type BookingStatus =
  | "PENDING"
  | "BOOKED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export interface AdminBooking {
  id: number;
  patient_id: number;
  patient_icpc_id: number;
  patient_name: string;
  patient_phone: string | null;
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

interface BookingListResponse {
  items: AdminBooking[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export async function getAdminBookings(): Promise<AdminBooking[]> {
  const pageSize = 100;

  const first = await apiRequest<BookingListResponse>(
    `/bookings/admin?page=1&page_size=${pageSize}`
  );

  const results = [...first.items];

  for (let page = 2; page <= first.pages; page++) {
    const next = await apiRequest<BookingListResponse>(
      `/bookings/admin?page=${page}&page_size=${pageSize}`
    );
    results.push(...next.items);
  }

  return results;
}

export async function approveBooking(id: number, adminNotes?: string) {
  return apiRequest<AdminBooking>(`/bookings/${id}/approve`, {
    method: "PATCH",
    body: JSON.stringify({
      admin_notes: adminNotes?.trim() || null,
    }),
  });
}

export async function rejectBooking(id: number, reason: string) {
  if (!reason.trim()) {
    throw new Error("A rejection reason is required.");
  }

  return apiRequest<AdminBooking>(`/bookings/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify({
      admin_notes: reason.trim(),
    }),
  });
}

export async function cancelAdminBooking(
  id: number,
  reason: string
) {
  if (!reason.trim()) {
    throw new Error("A cancellation reason is required.");
  }

  return apiRequest<AdminBooking>(
    `/bookings/admin/${id}/cancel`,
    {
      method: "PATCH",
      body: JSON.stringify({
        cancellation_reason: reason.trim(),
      }),
    }
  );
}

export async function rescheduleAdminBooking(
  id: number,
  newSlotId: number
) {
  return apiRequest<AdminBooking>(
    `/bookings/admin/${id}/reschedule`,
    {
      method: "PATCH",
      body: JSON.stringify({
        new_slot_id: newSlotId,
      }),
    }
  );
}

export async function completeBooking(id: number) {
  return apiRequest<AdminBooking>(
    `/bookings/admin/${id}/complete`,
    { method: "PATCH" }
  );
}

export async function markBookingNoShow(id: number) {
  return apiRequest<AdminBooking>(
    `/bookings/admin/${id}/no-show`,
    { method: "PATCH" }
  );
}
