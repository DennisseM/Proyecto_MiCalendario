// src/firebaseConfig.ts

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// ✅ Exporta los servicios ya inicializados por @react-native-firebase
export const db = firestore();
export { auth };
