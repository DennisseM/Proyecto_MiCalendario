import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Image } from 'react-native';
import CustomInput from '../Componentes/CustomInput';
import CustomButton from '../Componentes/CustomButton';
import { useAuth } from '../contexts/AuthContext';
import { i18n, useLanguage } from "../contexts/LanguageContext";

// Importamos la función de login desde Firebase
import { iniciarSesion } from '../Firebase/authService';

const LoginScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useAuth();
  const { changeLanguage, language } = useLanguage();

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert('🌸 Campos incompletos', 'Por favor llena tu correo y contraseña');
        return;
      }

      const firebaseUser = await iniciarSesion(email, password);

      // Verificamos que el usuario exista y tenga UID
      if (!firebaseUser || !firebaseUser.uid) {
        Alert.alert('Error inesperado', 'No se pudo obtener el usuario. Intenta de nuevo.');
        return;
      }

      // Guardamos el usuario completo en el contexto
      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || null,
      });

      navigation.navigate('HomeScreen');
    } catch (error: any) {
      console.error('Error al iniciar sesión:', error.message);
      Alert.alert('Error de acceso', 'Correo o contraseña incorrectos. Intenta de nuevo 🐾');
    }
  };

  const handleRegistro = () => {
    navigation.navigate('RegistroScreen');
  };
  const handleOlvContraseña = () => {
    navigation.navigate('RecuperarContraseniaScreen');
  };
  const handleOlvIdiomas = () => {
    navigation.navigate('IdiomasScreen');
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />
      <Image source={require('../assets/images/gatitodormido.png')} style={styles.gatito} />
      <Text style={styles.title}>{i18n.t("alreadyHaveAccount")} 🌸</Text>
      <Text style={styles.title}>{i18n.t("enterHere")}</Text>

      <CustomInput type="correo" value={email} title="Correo" onChange={setEmail} />
      <CustomInput type="contraseña" value={password} title="Contraseña" onChange={setPassword} required />

      <CustomButton title={i18n.t('signIn')} onPress={handleLogin} variant="secundary" />
      <CustomButton title={i18n.t('signUp')} onPress={handleRegistro} variant="secundary" />
      <CustomButton title={i18n.t('forgotPassword')} onPress={handleOlvContraseña} variant="secundary" />
      <CustomButton title={i18n.t('languages')} onPress={handleOlvIdiomas} variant="secundary" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flex: 1,
    justifyContent: 'center',
  },
  fondo: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
    opacity: 0.4,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    alignSelf: 'center',
  },
  gatito: {
    width: 140,
    height: 140,
    alignSelf: 'center',
    marginBottom: 20,
  },
});

export default LoginScreen;
