// src/Firebase/authService.ts

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  User,
} from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';

/**
 * Registra al usuario en Auth, guarda su perfil en Firestore
 * y devuelve el objeto User ya autenticado.
 */
export const registrarUsuario = async (
  correo: string,
  contraseña: string,
  nombre: string,
  edad: number
): Promise<User> => {
  const userCredential = await createUserWithEmailAndPassword(auth, correo, contraseña);
  const user = userCredential.user;

  // 🔥 No atrapamos errores aquí
  await setDoc(doc(db, 'usuarios', user.uid), {
    nombre,
    edad,
    email: correo,
    creadoEn: new Date(),
  });

  return user;
};

/**
 * Inicia sesión con correo y contraseña
 * y devuelve el objeto User autenticado.
 */
export const iniciarSesion = async (
  correo: string,
  contraseña: string
): Promise<User> => {
  const credenciales = await signInWithEmailAndPassword(
    auth,
    correo,
    contraseña
  );
  return credenciales.user;
};
