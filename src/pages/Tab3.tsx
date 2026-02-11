import React, { useEffect, useState } from "react";
import {
  IonLabel,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  IonToast,
} from "@ionic/react";
import {
  callOutline,
  personCircleOutline,
  refreshOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  timeOutline,
  chatbubbleEllipsesOutline,
} from "ionicons/icons";

import { useAuth } from "../context/AuthContext";
import {
  listAllReservations,
  confirmReservation,
  cancelReservationAsAdmin,
  listReservationEvents,
} from "../services/reservations";
import EventsModal, { ReservationEvent } from "../components/EventsModal";
import { usersApi } from "../services/users";

const statusColor = (s: string) => {
  if (s === "CONFIRMED") return "success";
  if (s === "CANCELLED") return "medium";
  return "warning";
};

const statusLabel = (s: string) => {
  if (s === "CONFIRMED") return "Confirmada";
  if (s === "CANCELLED") return "Cancelada";
  return "Pendiente";
};

type UserMini = { fullName?: string; phone?: string };
type ReservationVM = any & { user?: UserMini };

const Tab3: React.FC = () => {
  const { logout, isAdmin } = useAuth();

  const [reservations, setReservations] = useState<ReservationVM[]>([]);
  const [toast, setToast] = useState<{ show: boolean; msg: string }>({ show: false, msg: "" });
  const [loading, setLoading] = useState(false);

  const [eventsOpen, setEventsOpen] = useState(false);
  const [events, setEvents] = useState<ReservationEvent[]>([]);
  const [eventsReservationId, setEventsReservationId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {

      const base: ReservationVM[] = (await listAllReservations()) ?? [];

      const uniqueUserIds = Array.from(new Set(base.map((r: any) => r.userId).filter(Boolean))) as number[];

      const usersMap = new Map<number, UserMini>();
      await Promise.all(
        uniqueUserIds.map(async (uid) => {
          try {
            const u = await usersApi.getById(uid);
            usersMap.set(uid, { fullName: u.fullName, phone: u.phone });
          } catch {
            usersMap.set(uid, {});
          }
        })
      );

      setReservations(
        base.map((r: any) => ({
          ...r,
          user: usersMap.get(r.userId) || {},
        }))
      );
    } catch {
      setToast({ show: true, msg: "Error cargando reservas" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const onConfirm = async (id: number) => {
    try {
      await confirmReservation(id);
      setToast({ show: true, msg: "Reserva confirmada ✅" });
      await load();
    } catch {
      setToast({ show: true, msg: "No se pudo confirmar" });
    }
  };

  const onCancel = async (id: number) => {
    try {
      await cancelReservationAsAdmin(id);
      setToast({ show: true, msg: "Reserva cancelada" });
      await load();
    } catch {
      setToast({ show: true, msg: "No se pudo cancelar" });
    }
  };

  const onEvents = async (id: number) => {
    try {
      const ev = await listReservationEvents(id);
      setEventsReservationId(id);
      setEvents(ev ?? []);
      setEventsOpen(true);
    } catch {
      setToast({ show: true, msg: "No se pudo cargar eventos" });
    }
  };

  if (!isAdmin) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Admin</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <p>No eres admin.</p>
          <IonButton expand="block" color="danger" onClick={logout}>
            Cerrar sesión
          </IonButton>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Admin · Reservas</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonButton expand="block" onClick={load} disabled={loading} color="secondary">
          <IonIcon icon={refreshOutline} slot="start" />
          {loading ? "Cargando..." : "Refrescar"}
        </IonButton>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
            <IonSpinner name="crescent" />
          </div>
        ) : null}

        {reservations.map((r) => (
          <IonCard key={r.id}>
            <IonCardHeader>
              <IonCardTitle>Reserva #{r.id}</IonCardTitle>
              <IonCardSubtitle>
                Mesa {r.tableId} · {r.reservationDate} {r.reservationTime}
              </IonCardSubtitle>
            </IonCardHeader>

            <IonCardContent>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                <IonChip color={statusColor(r.status)}>
                  <IonLabel>{statusLabel(r.status)}</IonLabel>
                </IonChip>

                <IonChip>
                  <IonIcon icon={timeOutline} />
                  <IonLabel>&nbsp;{r.partySize} pers.</IonLabel>
                </IonChip>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <IonIcon icon={personCircleOutline} />
                  <span>
                    <b>Cliente:</b> {r.user?.fullName || `User ${r.userId}`}
                  </span>
                </div>

                {r.user?.phone ? (
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <IonIcon icon={callOutline} />
                    <span>
                      <b>Tel:</b> {r.user.phone}
                    </span>
                  </div>
                ) : null}

                {/* ✅ NOTAS */}
                {r.notes ? (
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <IonIcon icon={chatbubbleEllipsesOutline} />
                    <span>
                      <b>Notas:</b> {r.notes}
                    </span>
                  </div>
                ) : null}
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <IonButton onClick={() => onEvents(r.id)} fill="outline" color="secondary">
                  Eventos
                </IonButton>

                <IonButton
                  color="success"
                  onClick={() => onConfirm(r.id)}
                  disabled={r.status === "CONFIRMED"}
                >
                  <IonIcon icon={checkmarkCircleOutline} slot="start" />
                  Confirmar
                </IonButton>

                <IonButton color="danger" onClick={() => onCancel(r.id)}>
                  <IonIcon icon={closeCircleOutline} slot="start" />
                  Cancelar
                </IonButton>
              </div>
            </IonCardContent>
          </IonCard>
        ))}

        <IonButton expand="block" color="danger" onClick={logout}>
          Cerrar sesión
        </IonButton>

        <EventsModal
          isOpen={eventsOpen}
          onClose={() => setEventsOpen(false)}
          reservationId={eventsReservationId}
          events={events}
        />

        <IonToast
          isOpen={toast.show}
          message={toast.msg}
          duration={2000}
          onDidDismiss={() => setToast({ show: false, msg: "" })}
        />
      </IonContent>
    </IonPage>
  );
};

export default Tab3;
