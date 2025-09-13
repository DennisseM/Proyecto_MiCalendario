import { createContext, useContext, useState } from "react";

// Tipo de usuario compatible con Firebase
type User = {
  uid: string;
  email: string | null;
  displayName?: string | null;
} | null;

// Tipo del contexto
type AuthContextType = {
  user: User;
  isAllowed: boolean;
  setUser: (user: User) => void;
  logout: () => void;
};

// Creamos el contexto
const AuthContext = createContext<AuthContextType | null>(null);

// Proveedor del contexto
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [isAllowed, setIsAllowed] = useState<boolean>(false);

  // Actualiza el usuario y marca como permitido
  const handleSetUser = (user: User) => {
    setUser(user);
    setIsAllowed(!!user);
  };

  // Cierra sesión
  const logout = () => {
    setUser(null);
    setIsAllowed(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAllowed, setUser: handleSetUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para acceder al contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
};
