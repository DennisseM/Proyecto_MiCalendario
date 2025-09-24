// src/Firebase/notasService.ts

import firestore from '@react-native-firebase/firestore'; // ✅ SDK nativo para Firestore
import auth from '@react-native-firebase/auth'; // ✅ SDK nativo para Auth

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
  // ✅ Obtenemos el usuario actual desde Firebase Auth
  const user = auth().currentUser;
  if (!user) return;

  // ✅ Referencia al documento de la nota en Firestore
  const ref = firestore()
    .collection('usuarios')
    .doc(user.uid)
    .collection('notas')
    .doc(fecha);

  // ✅ Guardamos los datos con merge para no sobrescribir
  await ref.set(
    {
      ...(startPeriod !== undefined && { startPeriod }),
      ...(bleedingRating !== undefined && { bleedingRating }),
      ...(endPeriod !== undefined && { endPeriod }),
      ...(sintomas && { sintomas }),
      ...(animo && { animo }),
      timestamp: firestore.Timestamp.now(), // ✅ Marca de tiempo nativa
    },
    { merge: true }
  );
};
