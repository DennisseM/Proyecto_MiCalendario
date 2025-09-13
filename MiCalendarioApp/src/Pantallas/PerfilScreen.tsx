import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../Firebase/firebaseConfig';
import { i18n, useLanguage } from "../contexts/LanguageContext";

const PerfilScreen = () => {
  const { changeLanguage, language } = useLanguage();
  const { user, logout } = useAuth();
  const [perfil, setPerfil] = useState<{ nombre?: string; edad?: number } | null>(null);
  useEffect(() => {
    const cargarPerfil = async () => {
      if (!user?.uid) return;
      try {
        const docRef = doc(db, 'usuarios', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setPerfil(docSnap.data());
        } else {
          console.warn('No se encontró el perfil en Firestore');
        }
      } catch (error) {
        console.error('Error al cargar perfil:', error);
        Alert.alert('Error', i18n.t('sessionClosed'));
      }
    };
    cargarPerfil();
  }, [user]);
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
      <Text style={styles.title}>{i18n.t('welcomeBack', {name: perfil?.nombre || user.displayName || i18n.t('noName'),})}</Text>
      <View style={styles.infoContainer}>
        <Text style={styles.info}>👤 {i18n.t('nameLabel')}: {perfil?.nombre || user.displayName || i18n.t('noName')}</Text>
        {perfil?.edad !== undefined && (
          <Text style={styles.info}>🎂 {i18n.t('ageLabel')}: {perfil.edad} años</Text>)}
        <Text style={styles.info}>📧 {i18n.t('emailLabel')}: {user.email}</Text>
      </View>
      <TouchableOpacity style={styles.logoutButton}onPress={() => {
          logout();
          Alert.alert(i18n.t('sessionClosed'), i18n.t('comeBackSoon'));
        }}>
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
