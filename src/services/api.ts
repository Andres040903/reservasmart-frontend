// src/services/api.ts
import { CapacitorHttp, type HttpOptions } from '@capacitor/core';
import { API_BASE_URL } from '../config';

type RequestOptions = {
  params?: Record<string, any>;
  headers?: Record<string, string>;
};

function getAuthHeaders(extra?: Record<string, string>) {
  const token = localStorage.getItem('token');

  const base: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(extra ?? {}),
  };

  if (token) base.Authorization = `Bearer ${token}`;
  return base;
}

async function request<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  url: string,
  data?: any,
  options?: RequestOptions
): Promise<T> {
  const httpOptions: HttpOptions = {
    url: `${API_BASE_URL}/api${url}`,
    headers: getAuthHeaders(options?.headers),
    params: options?.params,
    data,
  };

  const res =
    method === 'GET'
      ? await CapacitorHttp.get(httpOptions)
      : method === 'POST'
      ? await CapacitorHttp.post(httpOptions)
      : method === 'PUT'
      ? await CapacitorHttp.put(httpOptions)
      : await CapacitorHttp.request({ ...httpOptions, method: 'DELETE' });

  return res.data as T;
}

export const api = {
  get: <T>(url: string, options?: RequestOptions) =>
    request<T>('GET', url, undefined, options),

  post: <T>(url: string, data?: any, options?: RequestOptions) =>
    request<T>('POST', url, data, options),

  put: <T>(url: string, data?: any, options?: RequestOptions) =>
    request<T>('PUT', url, data, options),

  delete: <T>(url: string, options?: RequestOptions) =>
    request<T>('DELETE', url, undefined, options),
};
