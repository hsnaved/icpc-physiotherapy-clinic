import { apiRequest } from "@/lib/api";

export interface Doctor {
  id: number;
  name: string;
  qualification: string;
  experience: number;
  specialization: string;
  bio: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DoctorCreate {
  name: string;
  qualification: string;
  experience: number;
  specialization: string;
  bio: string | null;
  image_url: string | null;
}

export type DoctorUpdate = Partial<DoctorCreate>;

export function getDoctors() {
  return apiRequest<Doctor[]>("/doctors/");
}

export function getAdminDoctors() {
  return apiRequest<Doctor[]>("/doctors/admin");
}

export function createDoctor(data: DoctorCreate) {
  return apiRequest<Doctor>("/doctors/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateDoctor(id: number, data: DoctorUpdate) {
  return apiRequest<Doctor>(`/doctors/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function updateDoctorStatus(id: number, is_active: boolean) {
  return apiRequest<Doctor>(`/doctors/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ is_active }),
  });
}