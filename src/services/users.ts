import { api } from "./api";

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type UserResponse = {
  id: number;
  fullName: string;
  email: string;
  role?: string;
  phone?: string;
};

export const usersApi = {
  register(payload: RegisterPayload) {
    return api.post<UserResponse>('/users/register', payload);
  },

  login(payload: LoginPayload) {
    return api.post<UserResponse>('/users/login', payload);
  },

  getById(id: number) {
    return api.get<UserResponse>(`/users/${id}`);
  },
};

