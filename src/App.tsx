import React from "react";
import { Redirect, Route } from "react-router-dom";
import { IonApp, IonRouterOutlet, setupIonicReact } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";

import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";
import "./theme/variables.css";

import Tab1 from "./pages/Tab1";
import Tab2 from "./pages/Tab2";
import Tab3 from "./pages/Tab3";

import Login from "./pages/Login";
import Register from "./pages/Register";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

import {
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from "@ionic/react";
import { calendarOutline, timeOutline, shieldCheckmarkOutline } from "ionicons/icons";

setupIonicReact();

const TabsUser: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Route exact path="/tabs/reservas" component={Tab1} />
      <Route exact path="/tabs/historial" component={Tab2} />
      <Route exact path="/tabs">
        <Redirect to="/tabs/reservas" />
      </Route>
    </IonRouterOutlet>

    <IonTabBar slot="bottom">
      <IonTabButton tab="reservas" href="/tabs/reservas">
        <IonIcon icon={calendarOutline} />
        <IonLabel>Reservas</IonLabel>
      </IonTabButton>

      <IonTabButton tab="historial" href="/tabs/historial">
        <IonIcon icon={timeOutline} />
        <IonLabel>Historial</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
);

const TabsAdmin: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>
      <Route exact path="/admin" component={Tab3} />
      <Route exact path="/admin-tabs">
        <Redirect to="/admin" />
      </Route>
    </IonRouterOutlet>

    <IonTabBar slot="bottom">
      <IonTabButton tab="admin" href="/admin">
        <IonIcon icon={shieldCheckmarkOutline} />
        <IonLabel>Admin</IonLabel>
      </IonTabButton>
    </IonTabBar>
  </IonTabs>
);

const TabsGate: React.FC = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <TabsAdmin /> : <TabsUser />;
};

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <IonReactRouter>
        <IonRouterOutlet>
          {/* ✅ 1) públicas */}
          <Route exact path="/login" component={Login} />
          <Route exact path="/register" component={Register} />

          {/* ✅ 2) raíz: manda a login */}
          <Route exact path="/">
            <Redirect to="/login" />
          </Route>

          {/* ✅ 3) protegidas (solo después de las públicas) */}
          <ProtectedRoute path="/tabs" component={TabsGate} />
          <ProtectedRoute path="/admin" component={TabsGate} />

          {/* ✅ 4) fallback */}
          <Route>
            <Redirect to="/login" />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </AuthProvider>
  </IonApp>
);

export default App;
