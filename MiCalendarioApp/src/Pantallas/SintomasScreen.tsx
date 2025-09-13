import React, { useState, useEffect } from 'react';
// Importa componentes visuales de React Native
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
// Importa el sistema de traducciones para mostrar textos en el idioma activo
import { i18n } from '../contexts/LanguageContext';
// Importa el contexto global de nota
import { useNota } from '../contexts/NotaContext';

// Define el tipo de cada síntoma con una clave y una etiqueta traducida
type Sintoma = { key: string; label: string };

// Define las secciones de síntomas agrupadas por categoría
const SECTIONS: { titleKey: string; data: Sintoma[] }[] = [
  {
    titleKey: 'recent', // Categoría: síntomas recientes
    data: [
      { key: 'pelvicPain', label: i18n.t('pelvicPain') },
      { key: 'difficultyConcentrating', label: i18n.t('difficultyConcentrating') },
      { key: 'fatigue', label: i18n.t('fatigue') },
      { key: 'stress', label: i18n.t('stress') },
      { key: 'insomnia', label: i18n.t('insomnia') },
      { key: 'anxiety', label: i18n.t('anxiety') },
      { key: 'abdominalCramps', label: i18n.t('abdominalCramps') },
      { key: 'irritation', label: i18n.t('irritation') },
    ],
  },
  {
    titleKey: 'head', // Categoría: síntomas relacionados con la cabeza
    data: [
      { key: 'headache', label: i18n.t('headache') },
      { key: 'migraine', label: i18n.t('migraine') },
      { key: 'dizziness', label: i18n.t('dizziness') },
      { key: 'acne', label: i18n.t('acne') },
      { key: 'fever', label: i18n.t('fever') },
    ],
  },
];

// Componente principal que representa la pantalla de síntomas
const SintomasScreen = ({ navigation }: any) => {
  const { nota, setNota } = useNota(); // 🧠 Accede al contexto global
  const [ratings, setRatings] = useState<Record<string, number>>({});

  // Carga los síntomas guardados si existen
  useEffect(() => {
    if (nota.sintomas) {
      setRatings(nota.sintomas);
    }
  }, [nota.sintomas]);

  // Función que actualiza la calificación de un síntoma específico
  const onRate = (key: string, value: number) => {
    const updated = { ...ratings, [key]: value };
    setRatings(updated); // Actualiza localmente
    setNota({ sintomas: updated }); // 🧠 Actualiza en el contexto
  };

  // Función para volver a la pantalla anterior
  const guardarYVolver = () => {
    navigation.goBack(); // 🔙 Regresa a NotasScreen
  };

  return (
    <View style={styles.container}>
      {/* Imagen decorativa de fondo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />

      {/* Lista agrupada de síntomas por categoría */}
      <SectionList
        sections={SECTIONS} // Datos organizados por secciones
        keyExtractor={(item) => item.key} // Clave única por síntoma
        renderSectionHeader={({ section }) => (
          <Text style={styles.header}>
            {i18n.t(section.titleKey)} {/* Título de la sección traducido */}
          </Text>
        )}
        renderItem={({ item }) => {
          const rating = ratings[item.key] || 0; // Valor actual del síntoma
          return (
            <View style={styles.row}>
              <Text style={styles.label}>{item.label}</Text>
              <View style={styles.rating}>
                {/* Muestra 5 estrellas para calificar el síntoma */}
                {[1, 2, 3, 4, 5].map((i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => onRate(item.key, i)} // Al tocar, se actualiza la calificación
                  >
                    <Text style={styles.star}>
                      {i <= rating ? '★' : '☆'} {/* Estrella activa o vacía */}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        }}
        contentContainerStyle={styles.content} // Estilo del contenedor interno
      />

      {/* Botón para guardar y volver */}
      <TouchableOpacity style={styles.botonGuardar} onPress={guardarYVolver}>
        <Text style={styles.botonTexto}>{i18n.t('addNote')}</Text>
      </TouchableOpacity>
    </View>
  );
};

// Estilos visuales del componente
const styles = StyleSheet.create({
  // Contenedor principal con padding y fondo blanco
  container: {
    flex: 1,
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
  // Espacio adicional al final del contenido
  content: {
    paddingBottom: 24,
  },
  // Título de cada sección de síntomas
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
  },
  // Fila horizontal para cada síntoma
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  // Etiqueta del síntoma
  label: {
    flex: 1,
    fontSize: 16,
  },
  // Contenedor de estrellas
  rating: {
    flexDirection: 'row',
  },
  // Estilo de cada estrella
  star: {
    fontSize: 20,
    marginHorizontal: 2,
  },
  // Botón para guardar los síntomas
  botonGuardar: {
    alignSelf: 'center',
    backgroundColor: '#e91e63',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 24,
  },
  // Texto dentro del botón
  botonTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

// Exporta el componente para que pueda usarse en la navegación
export default SintomasScreen;
