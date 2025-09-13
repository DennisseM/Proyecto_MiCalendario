import React, { useState } from 'react';
// Importa componentes visuales de React Native
import {  View,  StyleSheet,  Text,  Image,  TouchableOpacity,} from 'react-native';
// Importa el componente de calendario interactivo
import { Calendar } from 'react-native-calendars';
// Importa el sistema de traducciones para mostrar textos en el idioma activo
import { i18n } from '../contexts/LanguageContext';
// Define el tipo de dato que devuelve el evento onDayPress del calendario
type FechaSeleccionada = {
  dateString: string; // Formato YYYY-MM-DD
  day: number;
  month: number;
  year: number;
  timestamp: number;
};
// Componente principal que representa la pantalla del calendario
const CalendarioScreen = ({ navigation }: any) => {
  // Estado para guardar la fecha seleccionada por la usuaria
  const [fechaSeleccionada, setFechaSeleccionada] = useState('');
  // Estado para mostrar una nota asociada a la fecha (puede venir de Firestore en el futuro)
  const [nota, setNota] = useState('');
  return (
    <View style={styles.container}>
      {/* Imagen decorativa de fondo */}
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.fondo} />
      {/* Título del calendario, traducido */}
      <Text style={styles.title}>{i18n.t('calendarTitle')}</Text>
      {/* Componente de calendario interactivo */}
      <Calendar
        // Al tocar una fecha, se actualiza el estado con esa fecha
        onDayPress={(day: FechaSeleccionada) => {
          setFechaSeleccionada(day.dateString);
        }}

        // Marca visualmente la fecha seleccionada
        markedDates={{
          [fechaSeleccionada]: {
            selected: true,
            marked: true,
            selectedColor: '#e91e63',
          },
        }}

        // Personalización visual del calendario
        theme={{
          selectedDayBackgroundColor: '#e91e63',
          todayTextColor: '#e91e63',
          arrowColor: '#e91e63',
          monthTextColor: '#e91e63',
          textDayFontWeight: '500',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '500',
        }}

        // Estilo adicional del calendario
        style={styles.calendar}
      />

      {/* Sección que aparece debajo del calendario cuando hay una fecha seleccionada */}
      {fechaSeleccionada !== '' && (
        <View style={styles.notaContainer}>
          {/* Muestra la fecha seleccionada */}
          <Text style={styles.notaFecha}>{fechaSeleccionada}</Text>

          {/* Muestra la nota si existe, o un mensaje si no hay nota */}
          {nota ? (
            <Text style={styles.notaTexto}>• {nota}</Text>
          ) : (
            <Text style={styles.notaTexto}>• {i18n.t('noNote')}</Text>
          )}

          {/* Botón para navegar a la pantalla de edición de nota */}
          <TouchableOpacity
            style={styles.botonNota}
            onPress={() => {
              navigation.navigate('NotasScreen', { fecha: fechaSeleccionada });
            }}
          >
            <Text style={styles.botonTexto}>{i18n.t('addNote')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

// Estilos visuales del componente
const styles = StyleSheet.create({
  // Contenedor principal con padding y fondo blanco
  container: {
    padding: 24,
    flex: 1,
    backgroundColor: '#fff',
  },
  // Imagen de fondo decorativa con opacidad
  fondo: {
    ...StyleSheet.absoluteFillObject,
    resizeMode: 'cover',
    opacity: 0.4,
  },
  // Título del calendario
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#e91e63',
  },
  // Estilo del calendario
  calendar: {
    borderRadius: 10,
    elevation: 2,
  },
  // Contenedor de la sección de nota
  notaContainer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#ffe4ec',
    borderRadius: 12,
  },
  // Fecha seleccionada
  notaFecha: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#e91e63',
  },
  // Texto de la nota o mensaje de ausencia
  notaTexto: {
    fontSize: 14,
    marginBottom: 12,
    color: '#444',
  },
  // Botón para añadir nota
  botonNota: {
    alignSelf: 'flex-start',
    backgroundColor: '#e91e63',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  // Texto dentro del botón
  botonTexto: {
    color: '#fff',
    fontSize: 14,
  },
});

// Exporta el componente para que pueda usarse en la navegación
export default CalendarioScreen;
