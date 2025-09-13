// src/firebaseConfig.ts

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

//  Configuración del proyecto Firebase
export const firebaseConfig = {
  apiKey: "AIzaSyC8jECNqi4HRQyjnXgxlnddSQo04J0l7Uo",
  authDomain: "micalendarioapp-b9e5d.firebaseapp.com",
  projectId: "micalendarioapp-b9e5d",
  storageBucket: "micalendarioapp-b9e5d.appspot.com",
  messagingSenderId: "402597169469",
  appId: "1:402597169469:android:33aedcf7db3b7159b0dd54"
};

//  Inicializa Firebase
const app = initializeApp(firebaseConfig);

//  Inicializa Firebase Auth (sin persistencia entre sesiones)
export const auth = getAuth(app);

//  Inicializa Firestore
export const db = getFirestore(app);
