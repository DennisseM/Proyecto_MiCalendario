import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { i18n } from '../contexts/LanguageContext';
import { db } from '../Firebase/firebaseConfig';
import { getAuth } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';

const HistorialNotasScreen = () => {
  const [notas, setNotas] = useState<{ fecha: string; data: any }[]>([]);

  // Carga las notas del usuario activo
  useEffect(() => {
    const cargarNotas = async () => {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) return;

      const ref = collection(db, 'usuarios', user.uid, 'notas');
      const snapshot = await getDocs(ref);

      const lista = snapshot.docs.map((doc) => ({
        fecha: doc.id,
        data: doc.data(),
      }));

      // Ordena por fecha descendente
      lista.sort((a, b) => b.fecha.localeCompare(a.fecha));

      setNotas(lista);
    };

    cargarNotas();
  }, []);

  // Muestra los detalles de una nota en un mensaje
  const mostrarDetalle = (nota: any, fecha: string) => {
    const {
      startPeriod,
      bleedingRating,
      endPeriod,
      animo,
      sintomas,
    } = nota;

    const sintomasTexto = sintomas
      ? Object.entries(sintomas)
          .map(([key, val]) => `${i18n.t(key)}: ${val}★`)
          .join('\n')
      : i18n.t('noSymptoms');

    Alert.alert(
      `${fecha}`,
      `
${i18n.t('startPeriod')}: ${startPeriod ? '✅' : '❌'}
${i18n.t('bleeding')}: ${bleedingRating || '-'}★
${i18n.t('endPeriod')}: ${endPeriod ? '✅' : '❌'}
${i18n.t('mood')}: ${animo ? i18n.t(animo) : i18n.t('noMood')}
${i18n.t('symptoms')}:\n${sintomasTexto}
      `.trim()
    );
  };

  return (
    <View style={styles.container}>
      {/* Imagen decorativa de fondo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />

      {/* Título */}
      <Text style={styles.title}>{i18n.t('noteHistory')}</Text>

      {/* Lista de fechas con flechita */}
      <FlatList
        data={notas}
        keyExtractor={(item) => item.fecha}
        renderItem={({ item }) => {
          const [y, m, d] = item.fecha.split('-');
          const fechaFormateada = `${parseInt(d)}/${parseInt(m)}/${y}`;
          return (
            <TouchableOpacity
              style={styles.item}
              onPress={() => mostrarDetalle(item.data, fechaFormateada)}
            >
              <Text style={styles.fecha}>{fechaFormateada}</Text>
              <Text style={styles.flecha}>→</Text>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.content}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#fff',
    position: 'relative',
  },
  fondo: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
    opacity: 0.3,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#e91e63',
  },
  content: {
    paddingBottom: 24,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  fecha: {
    fontSize: 16,
  },
  flecha: {
    fontSize: 18,
    color: '#888',
  },
});

export default HistorialNotasScreen;
