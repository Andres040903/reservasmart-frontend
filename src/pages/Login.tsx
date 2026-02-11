import React, { useState } from "react";
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonTitle,
  IonToolbar,
  IonToast,
} from "@ionic/react";
import { useHistory } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usersApi } from "../services/users";
import { adminSessionApi } from "../services/adminSessionApi";

import logo from "../assets/reservasmart-logo.png";

type Mode = "USER" | "ADMIN";

const Login: React.FC = () => {
  const history = useHistory();
  const auth = useAuth();

  const [mode, setMode] = useState<Mode>("USER");

  const [email, setEmail] = useState("");
  const [userPass, setUserPass] = useState("");

  const [username, setUsername] = useState("");
  const [adminPass, setAdminPass] = useState("");

  const [toast, setToast] = useState<{ show: boolean; msg: string }>({
    show: false,
    msg: "",
  });
  const [loading, setLoading] = useState(false);

  const isValidEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);

  const onLogin = async () => {
    try {
      setLoading(true);

      if (mode === "USER") {
        if (!isValidEmail(email)) throw new Error("Email inválido");
        if (userPass.length < 8) throw new Error("Contraseña mínima: 8");

        const res = await usersApi.login({
          email: email.trim().toLowerCase(),
          password: userPass,
        });

        auth.login({ userId: res.id, isAdmin: false });
        history.replace("/tabs/reservas"); // ✅ CAMBIO
      } else {
        if (!username.trim()) throw new Error("Usuario requerido");
        if (adminPass.length < 4) throw new Error("Contraseña requerida");

        const res = await adminSessionApi.login({
          username: username.trim(),
          password: adminPass,
        });

        auth.login({ userId: res.adminId, isAdmin: true });
        history.replace("/admin"); // ✅ CAMBIO
      }
    } catch (e: any) {
      setToast({ show: true, msg: e?.message || "Error de login" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img
                src={logo}
                alt="ReservaSmart"
                style={{ width: 26, height: 26, borderRadius: 6 }}
              />
              <span>ReservaSmart</span>
            </div>
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding auth-bg">
        <div style={{ display: "flex", justifyContent: "center", margin: "18px 0" }}>
          <img src={logo} alt="ReservaSmart" style={{ width: 96, height: 96, borderRadius: 20 }} />
        </div>

        <p style={{ textAlign: "center", opacity: 0.85, marginTop: -6 }}>
          App de reservas del restaurante <b>Brasa & Punto</b>
        </p>

        <IonSegment value={mode} onIonChange={(e) => setMode(e.detail.value as Mode)}>
          <IonSegmentButton value="USER">
            <IonLabel>Usuario</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="ADMIN">
            <IonLabel>Admin</IonLabel>
          </IonSegmentButton>
        </IonSegment>

        {mode === "USER" ? (
          <>
            <IonItem>
              <IonInput
                type="email"
                inputMode="email"
                autocomplete="email"
                label="Email"
                labelPlacement="stacked"
                value={email}
                onIonInput={(e) => setEmail(e.detail.value ?? "")}
              />
            </IonItem>

            <IonItem>
              <IonInput
                type="password"
                label="Contraseña"
                labelPlacement="stacked"
                value={userPass}
                onIonInput={(e) => setUserPass(e.detail.value ?? "")}
              />
            </IonItem>

            <IonButton color="primary" expand="block" onClick={onLogin} disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </IonButton>

            <IonButton
              color="secondary"
              expand="block"
              fill="clear"
              onClick={() => history.push("/register")}
            >
              Crear cuenta
            </IonButton>
          </>
        ) : (
          <>
            <IonItem>
              <IonInput
                label="Usuario admin"
                labelPlacement="stacked"
                value={username}
                onIonInput={(e) => setUsername(e.detail.value ?? "")}
              />
            </IonItem>

            <IonItem>
              <IonInput
                type="password"
                label="Contraseña admin"
                labelPlacement="stacked"
                value={adminPass}
                onIonInput={(e) => setAdminPass(e.detail.value ?? "")}
              />
            </IonItem>

            <IonButton color="primary" expand="block" onClick={onLogin} disabled={loading}>
              {loading ? "Entrando..." : "Entrar como admin"}
            </IonButton>
          </>
        )}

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

export default Login;
