import { createContext, useContext, useState } from 'react';

// ✅ Tipo de datos que componen una nota diaria
export type NotaData = {
  startPeriod?: boolean;
  bleedingRating?: number;
  endPeriod?: boolean;
  sintomas?: Record<string, number>;
  animo?: string;
};

// Tipo del contexto
type NotaContextType = {
  nota: NotaData;
  setNota: (data: Partial<NotaData>) => void;
  resetNota: () => void;
};

// Creamos el contexto
const NotaContext = createContext<NotaContextType | null>(null);

// Proveedor del contexto
export const NotaProvider = ({ children }: { children: React.ReactNode }) => {
  const [nota, setNotaState] = useState<NotaData>({});

  // Actualiza solo los campos que se reciben
  const setNota = (data: Partial<NotaData>) => {
    setNotaState((prev) => ({ ...prev, ...data }));
  };

  // Reinicia la nota
  const resetNota = () => {
    setNotaState({});
  };

  return (
    <NotaContext.Provider value={{ nota, setNota, resetNota }}>
      {children}
    </NotaContext.Provider>
  );
};

// Hook para acceder al contexto
export const useNota = () => {
  const context = useContext(NotaContext);
  if (!context) throw new Error('useNota debe usarse dentro de NotaProvider');
  return context;
};
