import React from "react";
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonTitle,
  IonToolbar,
} from "@ionic/react";

export type ReservationEvent = {
  id: number;
  reservationId: number;
  changedByUserId: number;
  fromStatus: string;
  toStatus: string;
  changedAt: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  reservationId: number | null;
  events: ReservationEvent[];
};

const fmt = (iso: string) =>
  iso.replace("T", " ").replace("Z", "").slice(0, 19);

const EventsModal: React.FC<Props> = ({ isOpen, onClose, reservationId, events }) => {
  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Historial de la reserva #{reservationId}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Cerrar</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {events.length === 0 ? (
          <p>No hay eventos registrados.</p>
        ) : (
          <IonList>
            {events.map((e) => (
              <IonItem key={e.id}>
                <IonLabel>
                  <h2 style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <IonBadge color="medium">{e.fromStatus}</IonBadge>
                    →
                    <IonBadge color="success">{e.toStatus}</IonBadge>
                  </h2>

                  <p>Fecha: {fmt(e.changedAt)}</p>
                  <p>Acción realizada por usuario ID: {e.changedByUserId}</p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonModal>
  );
};

export default EventsModal;
