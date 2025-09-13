import React, { useState } from 'react';
import { View, Text , StyleSheet , Image } from 'react-native';
import CustomInput from '../Componentes/CustomInput';
import CustomButton from '../Componentes/CustomButton';
import { useAuth } from '../contexts/AuthContext'; // ← Importa el contexto de autenticación
import { i18n, useLanguage } from "../contexts/LanguageContext";


const IdiomasScreen = ({ navigation }: any) => {
  
   // Accede al idioma actual y función para cambiarlo
  const { changeLanguage, language } = useLanguage();
  
  return (
    <View style={styles.container}>
      {/* Fondo decorativo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />
      {/* Gatito mascota */}
      <Image source={require('../assets/images/gatito_mariposa.png')} style={styles.gatito} />
      {/* Título */}
      <Text>Tu idioma actual de traducción: {language}</Text>
      <CustomButton title="Francés" onPress={() => changeLanguage("fr")} variant="tertiary" />
      <CustomButton title="Español" onPress={() => changeLanguage("es")} variant="tertiary" />
      <CustomButton title="Inglés" onPress={() => changeLanguage("en")} variant="tertiary" />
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
    ...StyleSheet.absoluteFillObject, // Hace que la imagen ocupe toda la pantalla
    resizeMode: 'cover',
    opacity: 0.4, // Ajuste de opacidad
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
export default IdiomasScreen;