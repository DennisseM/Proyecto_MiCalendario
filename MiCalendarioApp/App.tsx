const PushNotification = require('react-native-push-notification');

import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React, { useEffect } from "react";

// Importa las pantallas
import Login from "./src/Pantallas/LoginScreen";
import Home from "./src/Pantallas/HomeScreen";
import Calendario from "./src/Pantallas/CalendarioScreen";
import OlvContraseña from "./src/Pantallas/RecuperarContraseniaScreen";
import Idiomas from "./src/Pantallas/IdiomasScreen";
import Perfil from "./src/Pantallas/PerfilScreen";
import Notas from "./src/Pantallas/NotasScreen";
import Sintomas from "./src/Pantallas/SintomasScreen";
import Animo from "./src/Pantallas/AnimoScreen";
import Historial from "./src/Pantallas/HistorialScreen";
import Registro from "./src/Pantallas/RegistroScreen";

import { AuthProvider } from "./src/contexts/AuthContext";
import { LanguageProvider } from "./src/contexts/LanguageContext";
import { NotaProvider } from "./src/contexts/NotaContext";

const Stack = createNativeStackNavigator();

// ✅ Verifica el ciclo menstrual cada 24 horas mientras la app esté abierta
const verificarCicloPeriodico = () => {
  PushNotification.createChannel(
    {
      channelId: 'recordatorio-menstrual',
      channelName: 'Recordatorios Menstruales',
    },
    () => {}
  );

  const intervalo = setInterval(async () => {
    const uid = auth().currentUser?.uid;
    if (!uid) {
      console.log('[Notificación] No hay UID disponible');
      return;
    }

    const doc = await firestore().collection('usuarios').doc(uid).get();
    const data = doc.data();
    if (!data?.ultimaMenstruacion || !data?.duracionCiclo) {
      console.log('[Notificación] Datos incompletos en Firestore');
      return;
    }

    const ultimaMenstruacion = new Date(data.ultimaMenstruacion);
    const duracionCiclo = data.duracionCiclo;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const siguientePeriodo = new Date(ultimaMenstruacion);
    siguientePeriodo.setDate(siguientePeriodo.getDate() + duracionCiclo);
    siguientePeriodo.setHours(0, 0, 0, 0);

    const diasRestantes = Math.floor(
      (siguientePeriodo.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)
    );

    console.log('[Notificación] Días restantes:', diasRestantes);

    if (diasRestantes === 7 || diasRestantes === 1) {
      const mensaje =
        diasRestantes === 7
          ? 'Tu período podría comenzar en una semana.'
          : 'Tu período podría comenzar mañana.';

      console.log('[Notificación] Se disparará:', mensaje);

      PushNotification.localNotification({
        channelId: 'recordatorio-menstrual',
        title: 'Recordatorio menstrual',
        message: mensaje,
      });
    }
  }, 1000 * 60 * 60 * 24); // cada 24 horas

  return () => clearInterval(intervalo);
};


export default function App() {
  useEffect(() => {
    const limpiar = verificarCicloPeriodico();
    return limpiar;
  }, []);

  return (
    <NotaProvider>
      <LanguageProvider>
        <AuthProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="LoginScreen">
              <Stack.Screen name="HomeScreen" component={Home} />
              <Stack.Screen name="LoginScreen" component={Login} />
              <Stack.Screen name="RegistroScreen" component={Registro} />
              <Stack.Screen name="CalendarioScreen" component={Calendario} />
              <Stack.Screen name="IdiomasScreen" component={Idiomas} />
              <Stack.Screen name="PerfilScreen" component={Perfil} />
              <Stack.Screen name="NotasScreen" component={Notas} />
              <Stack.Screen name="SintomasScreen" component={Sintomas} />
              <Stack.Screen name="AnimoScreen" component={Animo} />
              <Stack.Screen name="RecuperarContraseniaScreen" component={OlvContraseña} />
              <Stack.Screen name="HistorialScreen" component={Historial} />
            </Stack.Navigator>
          </NavigationContainer>
        </AuthProvider>
      </LanguageProvider>
    </NotaProvider>
  );
}
