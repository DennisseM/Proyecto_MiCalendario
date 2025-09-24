import React, { useEffect, useState } from 'react';
import CustomButton from '../Componentes/CustomButton';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import firestore from '@react-native-firebase/firestore';
import { i18n, useLanguage } from '../contexts/LanguageContext';

const PerfilScreen = ({ navigation }: any) => {
  const handleOlvIdiomas = () => {
    navigation.navigate('IdiomasScreen');
  };
  const { changeLanguage, language } = useLanguage();
  const { user, logout } = useAuth();

  const [perfil, setPerfil] = useState<{
    nombre?: string;
    edad?: number;
    duracionPeriodo?: number;
  } | null>(null);

  const [duracionPeriodoInput, setDuracionPeriodoInput] = useState<string>('5');
  const duracionCiclo = 28; // ✅ Ciclo fijo por ahora

  useEffect(() => {
    const cargarPerfil = async () => {
      if (!user?.uid) return;
      try {
        const ref = firestore().collection('usuarios').doc(user.uid);
        const snapshot = await ref.get();

        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data) {
            setPerfil({
              nombre: data.nombre,
              edad: data.edad,
              duracionPeriodo: data.duracionPeriodo ?? 5,
            });
            setDuracionPeriodoInput(String(data.duracionPeriodo ?? 5));
          } else {
            setPerfil(null);
          }
        } else {
          console.warn('[Perfil] No se encontró el documento del usuario');
          setPerfil(null);
        }
      } catch (error) {
        console.error('[Perfil] Error al cargar perfil:', error);
        Alert.alert('Error', i18n.t('sessionClosed'));
      }
    };

    cargarPerfil();
  }, [user]);

  const guardarDuracionPeriodo = async () => {
    if (!user?.uid) return;
    const valor = parseInt(duracionPeriodoInput);
    if (isNaN(valor) || valor < 1 || valor > 15) {
      Alert.alert(i18n.t('invalidPeriodDuration'));
      return;
    }

    try {
      const ref = firestore().collection('usuarios').doc(user.uid);
      await ref.update({ duracionPeriodo: valor });
      setPerfil((prev) => ({ ...prev, duracionPeriodo: valor }));
      Alert.alert(i18n.t('saved'), i18n.t('periodDurationSaved'));
    } catch (error) {
      console.error('[Perfil] Error al guardar duración del período:', error);
      Alert.alert(i18n.t('error'), i18n.t('saveFailed'));
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{i18n.t('noUser')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />
      <Text style={styles.title}>
        {i18n.t('welcomeBack', {
          name: perfil?.nombre || user.displayName || i18n.t('noName'),
        })}
      </Text>

      <View style={styles.infoContainer}>
        <Text style={styles.info}>👤 {i18n.t('nameLabel')}: {perfil?.nombre || user.displayName || i18n.t('noName')}</Text>
        {perfil?.edad !== undefined && (
          <Text style={styles.info}>🎂 {i18n.t('ageLabel')}: {perfil.edad} años</Text>
        )}
        <Text style={styles.info}>📧 {i18n.t('emailLabel')}: {user.email}</Text>

        {/* Duración del período editable */}
        <View style={styles.row}>
          <Text style={styles.info}>🩸 {i18n.t('periodDuration')}:</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={duracionPeriodoInput}
            onChangeText={setDuracionPeriodoInput}
            maxLength={2}
          />
          <Text style={styles.info}> días</Text>
        </View>
        <TouchableOpacity style={styles.saveButton} onPress={guardarDuracionPeriodo}>
          <Text style={styles.saveText}>{i18n.t('save')}</Text>
        </TouchableOpacity>

        {/* Duración del ciclo fija */}
        <Text style={styles.info}>📆 {i18n.t('cycleDuration')}: {duracionCiclo} días</Text>
        <CustomButton title={i18n.t('languages')} onPress={handleOlvIdiomas} variant="secundary" />
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => {
          logout();
          Alert.alert(i18n.t('sessionClosed'), i18n.t('comeBackSoon'));
        }}
      >
        <Text style={styles.logoutText}>{i18n.t('signOut')}</Text>
      </TouchableOpacity>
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
    opacity: 0.3,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    alignSelf: 'center',
    textAlign: 'center',
  },
  infoContainer: {
    alignSelf: 'stretch',
    marginHorizontal: 24,
    marginTop: 16,
  },
  info: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'left',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    borderBottomWidth: 1,
    borderColor: '#888',
    width: 40,
    textAlign: 'center',
    marginHorizontal: 8,
    fontSize: 16,
  },
  saveButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#e91e63',
  },
  saveText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 24,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#888',
  },
  logoutText: {
    fontSize: 16,
    color: '#444',
  },
});

export default PerfilScreen;
