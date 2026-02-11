import { api } from "./api";

type AdminLoginResponse = {
  adminId: number;
  username: string;
};

export const adminSessionApi = {
  login: async (data: { username: string; password: string }) => {
    return api.post<AdminLoginResponse>("/admin/login", data);
  },
};
