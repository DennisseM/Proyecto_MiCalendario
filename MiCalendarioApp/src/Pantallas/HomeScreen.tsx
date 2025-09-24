import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useAuth } from "../contexts/AuthContext";
import CustomInput from '../Componentes/CustomInput';
import CustomButton from '../Componentes/CustomButton';
import { i18n, useLanguage } from "../contexts/LanguageContext";

const HomeScreen = ({ navigation }: any) => {
  // Obtiene el usuario autenticado
  const { user } = useAuth();
  const { changeLanguage, language } = useLanguage();

  // Funciones de navegación
  const handleIngreso = () => {
    navigation.navigate('LoginScreen');
  };
  const handleCalendario = () => {
    navigation.navigate('CalendarioScreen');
  };
  const handlePerfil = () => {
    navigation.navigate('PerfilScreen');
  };
  const handleHistorial = () => {
    navigation.navigate('HistorialScreen');
  };

  return (
    <View style={styles.container}>
      {/* Título con saludo */}
      <Text style={styles.title}>
        {user?.email
          ? `${i18n.t("welcomeText")} 🌸 ${user.email}`
          : i18n.t("sessionClosed")}
      </Text>

      {/* Fondo decorativo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />

      {/* Gatito mascota */}
      <Image source={require('../assets/images/gatito.png')} style={styles.gatito} />

      {/* Botones de navegación */}
      <CustomButton title={i18n.t('calendar')} onPress={handleCalendario} />
      <CustomButton title={i18n.t('history')} onPress={handleHistorial} />
      <CustomButton title={i18n.t('profile')} onPress={handlePerfil} />
    </View>
  );
};

// Estilos visuales
const styles = StyleSheet.create({
  container: {
    padding: 24,
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#fff',
    position: 'relative', // Hace que el fondo se quede atrás
  },
  fondo: {
    ...StyleSheet.absoluteFillObject, // Hace que la imagen ocupe toda la pantalla
    resizeMode: 'cover',
    opacity: 0.4, // Ajuste de opacidad
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#e91e63',
  },
  gatito: {
    width: 140,
    height: 140,
    alignSelf: 'center',
    marginBottom: 20,
  },
});

export default HomeScreen;
