import { api } from "./api";
import { session } from "./session";

export type ReservationStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export type Reservation = {
  id: number;
  userId: number;
  tableId: number;
  reservationDate: string; // YYYY-MM-DD
  reservationTime: string; // HH:mm
  partySize: number;
  status: ReservationStatus;
  notes?: string | null;
};

export type CreateReservationPayload = {
  userId: number;
  tableId: number;
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  notes?: string | null;
};

export type UpdateReservationPayload = {
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  notes?: string | null;
};

// ✅ Tipado de eventos (según tu Postman)
export type ReservationEvent = {
  id: number;
  reservationId: number;
  changedByUserId: number;
  fromStatus: ReservationStatus;
  toStatus: ReservationStatus;
  changedAt: string; // ISO
};

/** ✅ Mis reservas (GET /reservations?userId=7) */
export const listMyReservations = async () => {
  const userId = session.getUserId();
  if (!userId) throw new Error("No hay sesión");

  return api.get<Reservation[]>("/reservations", { params: { userId } });
};

/** ✅ Todas las reservas (admin) */
export const listAllReservations = async () => {
  return api.get<Reservation[]>("/reservations");
};

/** ✅ Crear reserva */
export const createReservation = async (payload: CreateReservationPayload) => {
  return api.post<Reservation>("/reservations", payload);
};

/** ✅ Editar reserva (para actualizar notes, etc.) */
export const updateReservation = async (
  reservationId: number,
  payload: UpdateReservationPayload
) => {
  return api.put<Reservation>(`/reservations/${reservationId}`, payload);
};

/** ✅ Cancelar (usuario) — changedByUserId sale de session */
export const cancelReservation = async (reservationId: number) => {
  const userId = session.getUserId();
  if (!userId) throw new Error("No hay sesión");

  return api.delete(`/reservations/${reservationId}`, {
    params: { changedByUserId: userId },
  });
};

/** ✅ Cambiar estado (admin) a CONFIRMED */
export const confirmReservation = async (reservationId: number) => {
  const adminId = session.getUserId();
  if (!adminId) throw new Error("No hay sesión admin");

  return api.post(`/reservations/${reservationId}/status`, {
    status: "CONFIRMED",
    changedByUserId: adminId,
  });
};

/** ✅ Cancelar (admin) — usando DELETE igual que usuario */
export const cancelReservationAsAdmin = async (reservationId: number) => {
  const adminId = session.getUserId();
  if (!adminId) throw new Error("No hay sesión admin");

  return api.delete(`/reservations/${reservationId}`, {
    params: { changedByUserId: adminId },
  });
};

/** ✅ Eventos de una reserva */
export const listReservationEvents = async (reservationId: number) => {
  return api.get<ReservationEvent[]>(`/reservations/${reservationId}/events`);
};

/** ✅ Alias (por si algún Tab antiguo usa listEvents) */
export const listEvents = listReservationEvents;
