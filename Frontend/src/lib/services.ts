
import { apiRequest } from "@/lib/api";

export type ServiceCategory = "GENERAL" | "SPECIALIZED";

export interface ApiService {
  id: number;
  name: string;
  category: ServiceCategory;
  image_url: string | null;
  short_description: string;
  full_description: string;
  benefits: string[] | null;
  duration_minutes: number | null;
  price: number | string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServicePayload {
  name: string;
  category: ServiceCategory;
  image_url: string | null;
  short_description: string;
  full_description: string;
  benefits: string[];
  duration_minutes: number | null;
  price: number | null;
  display_order: number;
}

export const getAdminServices = () =>
  apiRequest<ApiService[]>("/services/admin");

export const createService = (data: ServicePayload) =>
  apiRequest<ApiService>("/services/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateService = (id: number, data: Partial<ServicePayload>) =>
  apiRequest<ApiService>(`/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const updateServiceStatus = (id: number, is_active: boolean) =>
  apiRequest<ApiService>(`/services/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ is_active }),
  });

export const getServices = () =>
  apiRequest<ApiService[]>("/services/");

export const getServiceById = (id: number) =>
  apiRequest<ApiService>(`/services/${id}`);
