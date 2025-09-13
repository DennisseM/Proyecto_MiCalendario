import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { Text } from "react-native";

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


// import Historial from "./src/Pantallas/HistorialScreen";
import Registro from "./src/Pantallas/RegistroScreen";
import { AuthProvider } from "./src/contexts/AuthContext";
import { LanguageProvider } from "./src/contexts/LanguageContext";
import { NotaProvider } from "./src/contexts/NotaContext";
const Stack = createNativeStackNavigator();

/**reactive nagavitacion es quien nos ayuda a movernos en la pila de paginas */
/**Estructura para navegar */
export default function App() {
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
};
