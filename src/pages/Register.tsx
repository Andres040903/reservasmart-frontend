import React, { useState } from "react";
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonPage,
  IonTitle,
  IonToolbar,
  IonToast,
} from "@ionic/react";
import { useHistory } from "react-router-dom";
import { usersApi } from "../services/users";
import logo from "../assets/reservasmart-logo.png";

const Register: React.FC = () => {
  const history = useHistory();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [toast, setToast] = useState<{ show: boolean; msg: string }>({
    show: false,
    msg: "",
  });
  const [loading, setLoading] = useState(false);

  const isValidEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v);
  const isValidPhone = (v: string) => /^(\+593\d{9}|\d{10})$/.test(v.replace(/\s/g, ""));

  const onRegister = async () => {
    try {
      const p = phone.replace(/\s/g, "");

      if (fullName.trim().length < 3) throw new Error("Nombre muy corto");
      if (!isValidEmail(email)) throw new Error("Email inválido");
      if (!isValidPhone(p)) throw new Error("Celular inválido (10 dígitos o +593...)");
      if (password.length < 8) throw new Error("Contraseña mínima: 8");

      setLoading(true);

      await usersApi.register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: p,
      });

      setToast({ show: true, msg: "Cuenta creada ✅" });
      setTimeout(() => history.replace("/login"), 900);
    } catch (e: any) {
      setToast({ show: true, msg: e?.message || "Error al registrar" });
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

      {/* ✅ Fondo pro */}
      <IonContent className="ion-padding auth-bg">
        <div style={{ display: "flex", justifyContent: "center", margin: "18px 0" }}>
          <img
            src={logo}
            alt="ReservaSmart"
            style={{ width: 96, height: 96, borderRadius: 20 }}
          />
        </div>

        <p style={{ textAlign: "center", opacity: 0.85, marginTop: -6 }}>
          Registro para reservar en <b>Brasa & Punto</b>
        </p>

        <IonItem>
          <IonInput
            label="Nombre completo"
            labelPlacement="stacked"
            value={fullName}
            onIonInput={(e) => setFullName(e.detail.value ?? "")}
          />
        </IonItem>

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
            label="Celular"
            labelPlacement="stacked"
            inputMode="tel"
            placeholder="0999999999 o +593999999999"
            value={phone}
            onIonInput={(e) => setPhone(e.detail.value ?? "")}
          />
        </IonItem>

        <IonItem>
          <IonInput
            type="password"
            label="Contraseña"
            labelPlacement="stacked"
            value={password}
            onIonInput={(e) => setPassword(e.detail.value ?? "")}
          />
        </IonItem>

        <IonButton color="primary" expand="block" onClick={onRegister} disabled={loading}>
          {loading ? "Creando..." : "Crear cuenta"}
        </IonButton>

        <IonButton color="secondary" expand="block" fill="clear" onClick={() => history.push("/login")}>
          Volver a login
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

export default Register;
