import { api } from "./api";

export type CreateTablePayload = {
  tableNumber: number;
  capacity: number;
};

export const listTables = () => api.get("/tables");
export const createTable = (payload: CreateTablePayload) =>
  api.post("/tables", payload);
