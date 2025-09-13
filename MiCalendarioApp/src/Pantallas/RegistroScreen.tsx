import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import CustomInput from '../Componentes/CustomInput';
import CustomButton from '../Componentes/CustomButton';
import { i18n } from '../contexts/LanguageContext';
import { registrarUsuario } from '../Firebase/authService';

const RegistroScreen = ({ navigation }: any) => {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [edad, setEdad] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegistro = async () => {
    if (loading) return;

    setLoading(true);
        try {
      const user = await registrarUsuario(correo, contraseña, nombre, parseInt(edad, 10));
      Alert.alert(i18n.t('registrationSuccess'), i18n.t('accountCreated'));
      setNombre('');
      setCorreo('');
      setContraseña('');
      setEdad('');

      navigation.navigate('LoginScreen');
    } catch (error: any) {
      Alert.alert(i18n.t('registrationError'), error.message || i18n.t('unexpectedError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />
      <Image source={require('../assets/images/gatito_jugando.png')} style={styles.gatito} />

      <Text style={styles.title}>{i18n.t('registerTitle')}</Text>

      <CustomInput title={i18n.t('fullName')} value={nombre} onChange={setNombre} required />
      <CustomInput title={i18n.t('email')} value={correo} onChange={setCorreo} type="correo" required />
      <CustomInput title={i18n.t('password')} value={contraseña} onChange={setContraseña} type="contraseña" required />
      <CustomInput title={i18n.t('age')} value={edad} onChange={setEdad} type="number" />

      <CustomButton
        title={loading ? i18n.t('registering') : i18n.t('continue')}
        onPress={handleRegistro}
        variant="primary"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#fff',
    flexGrow: 1,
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
    color: '#e91e63',
    textAlign: 'center',
  },
  gatito: {
    width: 150,
    height: 140,
    alignSelf: 'center',
    marginBottom: 10,
  },
});

export default RegistroScreen;
