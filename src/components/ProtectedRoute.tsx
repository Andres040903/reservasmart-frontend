import React from "react";
import { Route, Redirect, RouteProps } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type Props = RouteProps & {
  component: React.ComponentType<any>;
};

export const ProtectedRoute: React.FC<Props> = ({
  component: Component,
  ...rest
}) => {
  const { userId, isAdmin } = useAuth();

  return (
    <Route
      {...rest}
      render={(props) => {
        const path = props.location.pathname;

        // ❌ No hay sesión
        if (!userId) {
          return <Redirect to="/login" />;
        }

        // 🛡 Admin intentando entrar a tabs de usuario
        if (isAdmin && path.startsWith("/tabs")) {
          return <Redirect to="/admin" />;
        }

        // 👤 Usuario intentando entrar a admin
        if (!isAdmin && path.startsWith("/admin")) {
          return <Redirect to="/tabs/reservas" />;
        }

        // ✅ Todo correcto
        return <Component {...props} />;
      }}
    />
  );
};
