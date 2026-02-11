import { api } from "./api";

export const listEventsByReservation = (reservationId: number) =>
  api.get(`/reservation-events/by-reservation/${reservationId}`);
