import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

/**
 * Registra un nuevo usuario en Firebase Auth y guarda su perfil en Firestore.
 */
export async function registrarUsuario(
  correo: string,
  contraseña: string,
  nombre: string,
  edad: number,
  duracionPeriodo: number,
  ultimaMenstruacion: Date | null
): Promise<FirebaseAuthTypes.UserCredential> {
  const credenciales = await auth().createUserWithEmailAndPassword(correo, contraseña);
  const uid = credenciales.user.uid;

  const perfil = {
    nombre,
    correo,
    edad,
    duracionPeriodo,
    duracionCiclo: 28,
    ultimaMenstruacion: ultimaMenstruacion?.toISOString().split('T')[0] ?? null,
    creadoEn: firestore.Timestamp.now(),
  };

  await firestore().collection('usuarios').doc(uid).set(perfil);

  return credenciales;
}

/**
 * Inicia sesión con correo y contraseña usando Firebase Auth.
 */
export const iniciarSesion = async (
  correo: string,
  contraseña: string
): Promise<FirebaseAuthTypes.User> => {
  const resultado = await auth().signInWithEmailAndPassword(correo, contraseña);
  return resultado.user;
};
