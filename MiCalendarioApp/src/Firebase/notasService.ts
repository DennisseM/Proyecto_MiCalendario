// src/Firebase/notasService.ts
import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { getAuth } from 'firebase/auth';

/**
 * Guarda los datos de la nota diaria en Firestore
 * incluyendo inicio, fin, sangrado, síntomas y estado de ánimo.
 */
export const guardarNotaDiaria = async ({
  fecha,
  startPeriod,
  bleedingRating,
  endPeriod,
  sintomas,
  animo,
}: {
  fecha: string;
  startPeriod?: boolean;
  bleedingRating?: number;
  endPeriod?: boolean;
  sintomas?: Record<string, number>;
  animo?: string;
}) => {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, 'usuarios', user.uid, 'notas', fecha);

  await setDoc(
    ref,
    {
      ...(startPeriod !== undefined && { startPeriod }),
      ...(bleedingRating !== undefined && { bleedingRating }),
      ...(endPeriod !== undefined && { endPeriod }),
      ...(sintomas && { sintomas }),
      ...(animo && { animo }),
      timestamp: Date.now(),
    },
    { merge: true }
  );
};
