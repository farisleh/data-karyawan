import axios from 'axios';
import type { Employee, EmployeeFormData, EmployeeListResponse } from '@/types/employee';

const api = axios.create({ baseURL: '/api' });

export interface ListParams {
  search?: string;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const employeeApi = {
  list: (params: ListParams) =>
    api.get<EmployeeListResponse>('/employees', { params }).then((r) => r.data),

  get: (id: string) => api.get<Employee>(`/employees/${id}`).then((r) => r.data),

  create: (data: EmployeeFormData) => api.post<{ ID: string }>('/employees', data).then((r) => r.data),

  update: (id: string, data: Omit<EmployeeFormData, 'NIK'>) =>
    api.put(`/employees/${id}`, data).then((r) => r.data),

  delete: (id: string) => api.delete(`/employees/${id}`).then((r) => r.data),
};

export const ocrApi = {
  plate: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<{ plate_text: string; confidence: number; provider: string; processing_ms: number }>(
      '/ocr/plate',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    ).then((r) => r.data);
  },
};
