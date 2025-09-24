import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { i18n } from '../contexts/LanguageContext';
import { useNota } from '../contexts/NotaContext'; // 🧠 Importa el contexto de nota

// Lista de estados de ánimo con su emoji y etiqueta traducida
const MOODS = [
  { key: 'sleepy', emoji: '😴', label: i18n.t('sleepy') },
  { key: 'sad', emoji: '😢', label: i18n.t('sad') },
  { key: 'bored', emoji: '😐', label: i18n.t('bored') },
  { key: 'tense', emoji: '😟', label: i18n.t('tense') },
  { key: 'sorry', emoji: '😞', label: i18n.t('sorry') },
  { key: 'dazed', emoji: '😵', label: i18n.t('dazed') },
  { key: 'honest', emoji: '🙂', label: i18n.t('honest') },
  { key: 'distressed', emoji: '😩', label: i18n.t('distressed') },
  { key: 'exhausted', emoji: '😫', label: i18n.t('exhausted') },
  { key: 'happy', emoji: '😊', label: i18n.t('happy') },
  { key: 'anxious', emoji: '😰', label: i18n.t('anxious') },
  { key: 'eager', emoji: '🤗', label: i18n.t('eager') },
];

const AnimoScreen = ({ navigation }: any) => {
  const { nota, setNota } = useNota(); // 🧠 Accede al estado global de nota

  // ✅ Función que se ejecuta al seleccionar un estado de ánimo
  const selectMood = (key: string) => {
    setNota({ ...nota, animo: key }); // ✅ Enviamos un objeto directamente
    navigation.goBack(); // 🔙 Regresa a la pantalla anterior (NotasScreen)
  };

  return (
    <View style={styles.container}>
      {/* Imagen de fondo decorativa */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />

      {/* Lista de estados de ánimo en formato grid */}
      <FlatList
        data={MOODS} // Datos que se van a renderizar
        keyExtractor={(item) => item.key} // Clave única por ítem
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => selectMood(item.key)} // Al tocar, se selecciona el estado
            onLongPress={() => console.log('Renombrar:', item.key)} // Al mantener presionado, se podría renombrar
          >
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.label}>{item.label}</Text>
          </TouchableOpacity>
        )}
        numColumns={3} // Muestra los ítems en 3 columnas
        contentContainerStyle={styles.content} // Estilo del contenedor interno
      />
    </View>
  );
};

// Estilos visuales del componente
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#fff',
    position: 'relative', // Necesario para que la imagen de fondo se coloque detrás
  },
  fondo: {
    ...StyleSheet.absoluteFillObject, // Ocupa toda la pantalla
    resizeMode: 'cover',
    opacity: 0.3, // Opacidad para que no opaque el contenido
  },
  content: {
    paddingBottom: 24,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    margin: 12,
  },
  emoji: {
    fontSize: 36,
  },
  label: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },
});

export default AnimoScreen;
