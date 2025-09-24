import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
// Importa el sistema de traducciones para mostrar textos en el idioma activo
import { i18n } from '../contexts/LanguageContext';
// Importa el servicio que guarda notas en Firestore
import { guardarNotaDiaria } from '../Firebase/notasService';
// Importa el contexto global de nota
import { useNota } from '../contexts/NotaContext';

// Componente principal que representa la pantalla de "Notas"
const NotasScreen = ({ navigation }: any) => {
  // 🧠 Accede al contexto global de nota
  const { nota, setNota, resetNota } = useNota();

  // Estado para desactivar el botón de guardar una vez que se haya guardado
  const [guardado, setGuardado] = useState(false);

  // Estado local para marcar si el período comenzó hoy
  const [startPeriod, setStartPeriod] = useState(nota.startPeriod || false);
  // Estado local para guardar la intensidad del sangrado (de 1 a 5 estrellas)
  const [bleedingRating, setBleedingRating] = useState(nota.bleedingRating || 0);
  // Estado local para marcar si el período terminó hoy
  const [endPeriod, setEndPeriod] = useState(nota.endPeriod || false);

  // 🧠 Sincroniza los estados locales con el contexto global cada vez que cambian
  useEffect(() => {
    setNota({ startPeriod, bleedingRating, endPeriod });
  }, [startPeriod, bleedingRating, endPeriod]);

  // 🔒 Función para guardar los datos en Firestore y desactivar el botón
  const guardarNota = async () => {
    const fecha = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD

    try {
      await guardarNotaDiaria({ fecha, ...nota }); // Guarda todos los datos del contexto
      setGuardado(true); // Desactiva el botón
      resetNota(); // Limpia el contexto para evitar duplicados
      Alert.alert(i18n.t('noteSaved'), i18n.t('noteSavedMessage'));
    } catch (error: any) {
      console.error('[Notas] Error al guardar nota:', error.message);
      Alert.alert(i18n.t('error'), i18n.t('noteSaveError'));
    }
  };

  // Renderiza la interfaz de la pantalla
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Imagen decorativa de fondo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />

      {/* Título de la sección, traducido */}
      <Text style={styles.section}>{i18n.t('today')}</Text>

      {/* Opción: marcar inicio del período */}
      <TouchableOpacity style={styles.row} onPress={() => setStartPeriod(!startPeriod)}>
        <Text style={styles.checkbox}>{startPeriod ? '☑️' : '⬜'}</Text>
        <Text style={styles.label}>{i18n.t('startPeriod')}</Text>
      </TouchableOpacity>

      {/* Opción: calificar intensidad del sangrado con estrellas */}
      <View style={styles.row}>
        <Text style={styles.label}>{i18n.t('bleeding')}</Text>
        <View style={styles.rating}>
          {[1, 2, 3, 4, 5].map((i) => (
            <TouchableOpacity key={i} onPress={() => setBleedingRating(i)}>
              <Text style={styles.star}>{i <= bleedingRating ? '★' : '☆'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Opción: marcar fin del período */}
      <TouchableOpacity style={styles.row} onPress={() => setEndPeriod(!endPeriod)}>
        <Text style={styles.checkbox}>{endPeriod ? '☑️' : '⬜'}</Text>
        <Text style={styles.label}>{i18n.t('endPeriod')}</Text>
      </TouchableOpacity>

      {/* Navegación a la pantalla de síntomas */}
      <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('SintomasScreen')}>
        <Text style={styles.label}>{i18n.t('symptoms')}</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Navegación a la pantalla de estado de ánimo */}
      <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('AnimoScreen')}>
        <Text style={styles.label}>{i18n.t('mood')}</Text>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {/* Botón para guardar la nota con estilo secundario y desactivación */}
      <TouchableOpacity
        style={[styles.botonGuardar, guardado && styles.botonDesactivado]}
        onPress={guardarNota}
        disabled={guardado}
      >
        <Text style={styles.botonTexto}>
          {guardado ? i18n.t('noteSaved') : i18n.t('addNote')}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

// Estilos visuales para cada parte de la interfaz
const styles = StyleSheet.create({
  // Contenedor principal con padding y fondo blanco
  container: {
    padding: 24,
    backgroundColor: '#fff',
    position: 'relative', // Permite que la imagen de fondo se coloque detrás
  },
  // Imagen de fondo decorativa con opacidad
  fondo: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
    opacity: 0.3,
  },
  // Título de sección
  section: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  // Fila horizontal para cada opción
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  // Estilo para el checkbox visual
  checkbox: {
    fontSize: 20,
    width: 32,
  },
  // Texto descriptivo de cada opción
  label: {
    flex: 1,
    fontSize: 16,
  },
  // Contenedor de estrellas para calificar
  rating: {
    flexDirection: 'row',
  },
  // Estilo de cada estrella
  star: {
    fontSize: 20,
    marginHorizontal: 2,
  },
  // Flecha para indicar navegación
  arrow: {
    fontSize: 20,
    color: '#888',
  },
  // Botón para guardar la nota (variant: secondary)
  botonGuardar: {
    alignSelf: 'center',
    backgroundColor: '#888', // Estilo secundario
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 24,
  },
  // Estilo para el botón desactivado
  botonDesactivado: {
    opacity: 0.5,
  },
  // Texto dentro del botón
  botonTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default NotasScreen;
