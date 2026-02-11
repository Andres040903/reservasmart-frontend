import React, { useEffect, useMemo, useState } from "react";
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  IonToast,
} from "@ionic/react";
import {
  calendarOutline,
  peopleOutline,
  timeOutline,
  restaurantOutline,
} from "ionicons/icons";

import { session } from "../services/session";
import { listTables } from "../services/tables";
import { createReservation } from "../services/reservations";
import { useAuth } from "../context/AuthContext";

type Table = {
  id: number;
  tableNumber?: number;
  capacity?: number;
};

const Tab1: React.FC = () => {
  const { logout } = useAuth();

  const [tables, setTables] = useState<Table[]>([]);
  const [tableId, setTableId] = useState<number | undefined>(undefined);

  const [reservationDate, setReservationDate] = useState("");
  const [reservationTime, setReservationTime] = useState("");
  const [partySize, setPartySize] = useState<number>(2);
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; msg: string }>({
    show: false,
    msg: "",
  });

  const userId = useMemo(() => session.getUserId(), []);

  const loadTables = async () => {
  const t = await listTables();
  setTables(Array.isArray(t) ? t : []);
  };


  useEffect(() => {
    loadTables().catch(() => setToast({ show: true, msg: "Error cargando mesas" }));
  }, []);

  const validate = () => {
    if (!userId) return "No hay sesión";
    if (!tableId) return "Selecciona una mesa";
    if (!reservationDate) return "Selecciona fecha";
    if (!reservationTime) return "Selecciona hora";
    if (!partySize || partySize < 1) return "Personas debe ser >= 1";

    // fecha no pasada
    const today = new Date();
    const d = new Date(reservationDate + "T00:00:00");
    const today0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (d < today0) return "La fecha no puede ser pasada";

    return null;
  };

  const onCreate = async () => {
    const msg = validate();
    if (msg) return setToast({ show: true, msg });

    try {
      setLoading(true);

      await createReservation({
        userId: userId!,
        tableId: tableId!,
        reservationDate,
        reservationTime,
        partySize,
        notes: notes.trim() ? notes.trim() : null,
      });

      setToast({ show: true, msg: "Reserva creada ✅" });

      // limpiar un poco
      setNotes("");
      setPartySize(2);
    } catch (e: any) {
      setToast({ show: true, msg: e?.message || "No se pudo crear" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Reservas</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>Nueva reserva</IonCardTitle>
            <IonCardSubtitle>ReservaSmart · Brasa & Punto</IonCardSubtitle>
          </IonCardHeader>

          <IonCardContent>
            <IonItem>
              <IonLabel position="stacked">Mesa</IonLabel>
              <IonSelect
                value={tableId}
                placeholder="Selecciona una mesa"
                onIonChange={(e) => setTableId(Number(e.detail.value))}
              >
                {tables.map((t) => (
                  <IonSelectOption key={t.id} value={t.id}>
                    Mesa #{t.tableNumber ?? t.id} {t.capacity ? `· Cap: ${t.capacity}` : ""}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>

            <IonItem>
              <IonIcon icon={calendarOutline} slot="start" />
              <IonInput
                type="date"
                label="Fecha"
                labelPlacement="stacked"
                value={reservationDate}
                onIonInput={(e) => setReservationDate(e.detail.value ?? "")}
              />
            </IonItem>

            <IonItem>
              <IonIcon icon={timeOutline} slot="start" />
              <IonInput
                type="time"
                label="Hora"
                labelPlacement="stacked"
                value={reservationTime}
                onIonInput={(e) => setReservationTime(e.detail.value ?? "")}
              />
            </IonItem>

            <IonItem>
              <IonIcon icon={peopleOutline} slot="start" />
              <IonInput
                type="number"
                label="Personas"
                labelPlacement="stacked"
                value={partySize}
                onIonInput={(e) => setPartySize(Number(e.detail.value ?? "2"))}
              />
            </IonItem>

            <IonItem>
              <IonIcon icon={restaurantOutline} slot="start" />
              <IonInput
                label="Notas (opcional)"
                labelPlacement="stacked"
                value={notes}
                onIonInput={(e) => setNotes(e.detail.value ?? "")}
              />
            </IonItem>

            <IonButton color="primary" expand="block" onClick={onCreate} disabled={loading}>
              {loading ? (
                <>
                  <IonSpinner name="dots" />&nbsp;Guardando...
                </>
              ) : (
                "Reservar"
              )}
            </IonButton>
          </IonCardContent>
        </IonCard>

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

export default Tab1;
