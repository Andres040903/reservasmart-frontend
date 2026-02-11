import React, { useEffect, useMemo, useState } from "react";
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  IonToast,
  IonTextarea,
} from "@ionic/react";
import {
  refreshOutline,
  timeOutline,
  swapHorizontalOutline,
  personOutline,
  chatbubbleEllipsesOutline,
  saveOutline,
  pencilOutline,
  closeOutline,
} from "ionicons/icons";
import { session } from "../services/session";
import {
  listMyReservations,
  listEvents,
  Reservation,
  updateReservation,
} from "../services/reservations";
import { useAuth } from "../context/AuthContext";

type ReservationEvent = {
  id: number;
  reservationId: number;
  changedByUserId: number;
  fromStatus: string;
  toStatus: string;
  changedAt: string;
};

const Tab2: React.FC = () => {
  const { logout } = useAuth();
  const userId = useMemo(() => session.getUserId(), []);

  const [myReservations, setMyReservations] = useState<Reservation[]>([]);
  const [selectedReservationId, setSelectedReservationId] = useState<number | undefined>(undefined);

  const [events, setEvents] = useState<ReservationEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const [toast, setToast] = useState<{ show: boolean; msg: string }>({ show: false, msg: "" });

  // ✅ edición de nota
  const [editing, setEditing] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");

  const loadMyReservations = async () => {
    if (!userId) {
      setToast({ show: true, msg: "No hay sesión" });
      return;
    }

    setLoading(true);
    try {
      const list = (await listMyReservations()) ?? [];
      setMyReservations(list);

      if (list.length > 0) {
        setSelectedReservationId(list[0].id);
      } else {
        setSelectedReservationId(undefined);
        setEvents([]);
      }
    } catch {
      setToast({ show: true, msg: "No se pudieron cargar tus reservas" });
    } finally {
      setLoading(false);
    }
  };

  const loadEvents = async (reservationId: number) => {
    setLoading(true);
    try {
      const ev = await listEvents(reservationId);
      setEvents(ev ?? []);
    } catch {
      setToast({ show: true, msg: "No se pudieron cargar eventos" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedReservationId) loadEvents(selectedReservationId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedReservationId]);

  const selectedReservation = myReservations.find((r) => r.id === selectedReservationId);

  // cuando cambia la reserva seleccionada, resetea edición
  useEffect(() => {
    setEditing(false);
    setNoteDraft(selectedReservation?.notes ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedReservationId]);

  const onSaveNotes = async () => {
    if (!selectedReservation) return;

    try {
      setLoading(true);

      await updateReservation(selectedReservation.id, {
        reservationDate: selectedReservation.reservationDate,
        reservationTime: selectedReservation.reservationTime,
        partySize: selectedReservation.partySize,
        notes: noteDraft.trim() ? noteDraft.trim() : null,
      });

      setToast({ show: true, msg: "Nota actualizada ✅" });
      setEditing(false);

      await loadMyReservations();
    } catch (e: any) {
      setToast({ show: true, msg: e?.message || "No se pudo guardar la nota" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Historial</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonButton expand="block" fill="outline" onClick={loadMyReservations} disabled={loading}>
          <IonIcon icon={refreshOutline} slot="start" />
          Recargar reservas
        </IonButton>

        <IonItem>
          <IonLabel position="stacked">Selecciona una reserva</IonLabel>
          <IonSelect
            value={selectedReservationId}
            placeholder="Mis reservas"
            onIonChange={(e) => setSelectedReservationId(Number(e.detail.value))}
          >
            {myReservations.map((r) => (
              <IonSelectOption key={r.id} value={r.id}>
                #{r.id} · Mesa {r.tableId} · {r.reservationDate} {r.reservationTime} · {r.status}
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
            <IonSpinner name="crescent" />
          </div>
        ) : null}

        {!selectedReservation ? (
          <p style={{ opacity: 0.8, marginTop: 12 }}>No tienes reservas todavía.</p>
        ) : (
          <>
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Reserva #{selectedReservation.id}</IonCardTitle>
              </IonCardHeader>

              <IonCardContent>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <IonChip>
                    <IonIcon icon={timeOutline} />
                    <IonLabel>
                      &nbsp;{selectedReservation.reservationDate} {selectedReservation.reservationTime}
                    </IonLabel>
                  </IonChip>

                  <IonChip>
                    <IonIcon icon={personOutline} />
                    <IonLabel>&nbsp;{selectedReservation.partySize} pers.</IonLabel>
                  </IonChip>

                  <IonChip color="medium">
                    <IonLabel>{selectedReservation.status}</IonLabel>
                  </IonChip>
                </div>

                {/* ✅ NOTAS (mostrar + editar) */}
                <div style={{ marginTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <IonIcon icon={chatbubbleEllipsesOutline} />
                    <b>Notas</b>
                  </div>

                  {!editing ? (
                    <>
                      <p style={{ opacity: 0.9, marginTop: 0 }}>
                        {selectedReservation.notes?.trim() ? selectedReservation.notes : "Sin notas."}
                      </p>

                      <IonButton size="small" fill="outline" onClick={() => setEditing(true)} disabled={loading}>
                        <IonIcon icon={pencilOutline} slot="start" />
                        Editar nota
                      </IonButton>
                    </>
                  ) : (
                    <>
                      <IonItem>
                        <IonTextarea
                          label="Editar nota"
                          labelPlacement="stacked"
                          autoGrow
                          value={noteDraft}
                          onIonInput={(e) => setNoteDraft(e.detail.value ?? "")}
                          placeholder="Ej: Mesa cerca de ventana, alergia a maní, etc."
                        />
                      </IonItem>

                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
                        <IonButton color="primary" onClick={onSaveNotes} disabled={loading}>
                          <IonIcon icon={saveOutline} slot="start" />
                          Guardar
                        </IonButton>

                        <IonButton
                          fill="outline"
                          color="medium"
                          onClick={() => {
                            setEditing(false);
                            setNoteDraft(selectedReservation.notes ?? "");
                          }}
                          disabled={loading}
                        >
                          <IonIcon icon={closeOutline} slot="start" />
                          Cancelar
                        </IonButton>
                      </div>
                    </>
                  )}
                </div>
              </IonCardContent>
            </IonCard>

            {events.length === 0 ? (
              <p style={{ opacity: 0.8 }}>Sin eventos todavía para esta reserva.</p>
            ) : (
              events.map((ev, idx) => (
                <IonCard key={ev.id ?? idx}>
                  <IonCardHeader>
                    <IonCardTitle>Evento #{idx + 1}</IonCardTitle>
                  </IonCardHeader>
                  <IonCardContent>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <IonChip>
                        <IonIcon icon={swapHorizontalOutline} />
                        <IonLabel>&nbsp;{ev.fromStatus} → {ev.toStatus}</IonLabel>
                      </IonChip>

                      <IonChip>
                        <IonIcon icon={timeOutline} />
                        <IonLabel>&nbsp;{new Date(ev.changedAt).toLocaleString()}</IonLabel>
                      </IonChip>
                    </div>

                    <p style={{ marginTop: 8, opacity: 0.85 }}>
                      Cambiado por: User {ev.changedByUserId}
                    </p>
                  </IonCardContent>
                </IonCard>
              ))
            )}
          </>
        )}

        {/* ✅ Cerrar sesión */}
        <IonButton expand="block" color="danger" onClick={logout}>
          Cerrar sesión
        </IonButton>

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

export default Tab2;
