import React, { createContext, useContext, useState, useEffect } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Importa almacenamiento local
// Define el tipo de tema permitido: claro o oscuro
type Theme = "light" | "dark";
// Crea el contexto de tema con valores iniciales por defecto
const ThemeContext = createContext<{
  theme: Theme;               // Estado actual del tema ("light" o "dark")
  toggleTheme: () => void;    // Función para cambiar entre temas
}>({
  theme: "light",             // Valor inicial por defecto
  toggleTheme: () => {},      // Función vacía (se sobrescribe en el proveedor)
}); 
// Componente proveedor que envuelve la app y gestiona el estado del tema
export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>("light"); // Estado local del tema

  // Al montar el componente, carga el tema guardado o detecta el del sistema
  useEffect(() => {
    const loadTheme = async () => {
      const storedTheme = await AsyncStorage.getItem("theme"); // Intenta recuperar el tema guardado
      if (storedTheme === "light" || storedTheme === "dark") {
        setTheme(storedTheme); // Si existe, lo aplica
      } else {
        const systemTheme = Appearance.getColorScheme(); // Obtiene el tema del sistema
        if (systemTheme === "dark") {
          setTheme("dark"); // Si el sistema está en modo oscuro, lo aplica
        }
      }
    };
    loadTheme(); // Ejecuta la carga al iniciar
  }, []);
  // Función para alternar entre tema claro y oscuro manualmente
  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light"; // Determina el nuevo tema
    setTheme(newTheme); // Actualiza el estado
    await AsyncStorage.setItem("theme", newTheme); // Guarda el nuevo tema en almacenamiento local
  };
  // Retorna el proveedor del contexto, compartiendo el estado y la función
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
// Hook personalizado para acceder al contexto desde cualquier componente
export const useTheme = () => {
  return useContext(ThemeContext); // Devuelve el valor actual del contexto
};
