// Importamos React y los componentes necesarios
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { i18n, useLanguage } from "../contexts/LanguageContext";

// Importamos componentes personalizados que ya usas en tu app
import CustomInput from '../Componentes/CustomInput';
import CustomButton from '../Componentes/CustomButton';

// Definimos el componente funcional de la pantalla
const RecuperarContraseniaScreen = ({ navigation }: any) => {
   // Accede al idioma actual y función para cambiarlo
    const { changeLanguage, language } = useLanguage();
  return (
    <View style={styles.container}>
      {/* Fondo decorativo con imagen de flor de cerezo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />

      {/* Gatito pensativo que acompaña emocionalmente al usuario */}
      <Image source={require('../assets/images/gatitopensando.png')} style={styles.gatito} />

      {/* Título principal de la pantalla */}
      <Text style={styles.title}>{i18n.t("alreadyHaveAccount")} 🐾</Text>

      {/* Subtítulo explicativo */}
      <Text style={styles.subtitle}>{i18n.t("passwordRecoveryPrompt")}</Text>

      {/* Campo de entrada para el correo electrónico */}
      <CustomInput
        type="correo"
        title="Correo electrónico"
        value=""           // Por ahora no guarda el valor
        onChange={() => {}} // Función vacía, ya que no hay lógica aún
      />

      {/* Botón para continuar (a futuro puede validar o enviar correo) */}
      <CustomButton
        title={i18n.t('continue')}
        onPress={() => {}} // Acción vacía por el momento
        variant="secundary"
      />

      {/* Botón para volver a la pantalla anterior */}
      <CustomButton
        title={i18n.t('goBack')}
        onPress={() => navigation.goBack()} // Regresa a la pantalla anterior
        variant="secundary"
      />
    </View>
  );
};

// Estilos visuales para la pantalla
const styles = StyleSheet.create({
  container: {
    padding: 24,         // Espaciado interno
    flex: 1,             // Ocupa toda la pantalla
    justifyContent: 'center', // Centra verticalmente el contenido
  },
  fondo: {
    ...StyleSheet.absoluteFillObject, // Hace que la imagen ocupe toda la pantalla
    resizeMode: 'cover',
    opacity: 0.4,         // Fondo semi-transparente
  },
  gatito: {
    width: 140,
    height: 140,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#e91e63',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    color: '#333',
  },
});

// Exportamos el componente para que pueda usarse en la navegación
export default RecuperarContraseniaScreen;
