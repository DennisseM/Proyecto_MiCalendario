import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { i18n } from '../contexts/LanguageContext';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

const HistorialNotasScreen = () => {
  const [notas, setNotas] = useState<{ fecha: string; data: any }[]>([]);
  const [expandida, setExpandida] = useState<string | null>(null);

  useEffect(() => {
    const cargarNotas = async () => {
      const user = auth().currentUser;
      if (!user) return;

      const ref = firestore()
        .collection('usuarios')
        .doc(user.uid)
        .collection('notas');

      const snapshot = await ref.get();

      const lista = snapshot.docs.map((doc) => ({
        fecha: doc.id,
        data: doc.data(),
      }));

      lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
      setNotas(lista);
    };

    cargarNotas();
  }, []);

  const renderEstrellas = (cantidad: number) => {
    return '⭐'.repeat(cantidad);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />
      <Image source={require('../assets/images/gatito_caja.png')} style={styles.gatito} />
      <Text style={styles.title}>{i18n.t('noteHistory')}</Text>

      {notas.map((item) => {
        const [y, m, d] = item.fecha.split('-');
        const fechaFormateada = `${parseInt(d)}/${parseInt(m)}/${y}`;
        const esExpandida = expandida === item.fecha;
        const nota = item.data;

        return (
          <TouchableOpacity
            key={item.fecha}
            style={styles.card}
            onPress={() => setExpandida(esExpandida ? null : item.fecha)}
            activeOpacity={0.8}
          >
            <View style={styles.header}>
              <Text style={styles.fecha}>{fechaFormateada}</Text>
              <Text style={styles.flecha}>{esExpandida ? '▼' : '▶'}</Text>
            </View>

            {esExpandida && (
              <View style={styles.detalle}>
                <Text style={styles.item}>
                  {i18n.t('startPeriod')}: {nota.startPeriod ? '✅' : '❌'}
                </Text>
                <Text style={styles.item}>
                  {i18n.t('bleeding')}: {nota.bleedingRating ? renderEstrellas(nota.bleedingRating) : '-'}
                </Text>
                <Text style={styles.item}>
                  {i18n.t('endPeriod')}: {nota.endPeriod ? '✅' : '❌'}
                </Text>
                <Text style={styles.item}>
                  {i18n.t('mood')}: {nota.animo ? i18n.t(nota.animo) : i18n.t('noMood')}
                </Text>

                {nota.sintomas ? (
                  Object.entries(nota.sintomas).map(([key, val]: any) => (
                    <Text key={key} style={styles.item}>
                      {i18n.t(key)}: {renderEstrellas(val)}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.item}>{i18n.t('noSymptoms')}</Text>
                )}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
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
    textAlign: 'center',
    color: '#93659cff', // ✅ Lila
  },
  card: {
    backgroundColor: '#dfdff7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fecha: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#93659cff',
  },
  flecha: {
    fontSize: 18,
    color: '#93659cff',
  },
  detalle: {
    marginTop: 12,
  },
  item: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  gatito: {
    width: 140,
    height: 140,
    alignSelf: 'center',
    marginBottom: 20,},
});

export default HistorialNotasScreen;
