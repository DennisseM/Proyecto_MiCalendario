import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  Alert,
  LogBox,
  ScrollView,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import auth from '@react-native-firebase/auth';
import { i18n } from '../contexts/LanguageContext';
import {
  obtenerDiasMenstruales,
  guardarInicioPeriodo,
  guardarFinPeriodo,
  obtenerPerfilUsuario,
} from '../Services/registroService';
import {
  predecirCiclosMenstruales,
} from '../Services/cicloService';

LogBox.ignoreLogs([
  'This method is deprecated',
  'Please use `getApp()` instead',
]);

// Tipo local para onDayPress
type DateDataLocal = {
  dateString: string;
  day?: number;
  month?: number;
  year?: number;
  timestamp?: number;
};

const CICLOS_MESES = 8;
// Umbral doble tap (más tolerante para accesibilidad)
const DOUBLE_TAP_DELAY = 500; // ms

const CalendarioScreen = ({ navigation }: any) => {
  const [duracionPeriodo, setDuracionPeriodo] = useState<number>(5);
  const [duracionCiclo, setDuracionCiclo]     = useState<number>(28);

  const [estimados, setEstimados]   = useState<Date[]>([]); // días estimados de periodos (bloques)
  const [reales, setReales]         = useState<Date[]>([]); // días registrados reales
  const [ovulacion, setOvulacion]   = useState<Date[]>([]); // derivado en useEffect
  const [fertiles, setFertiles]     = useState<Date[]>([]); // derivado en useEffect

  const [selected, setSelected] = useState<string>('');
  const [visibleMonthDate, setVisibleMonthDate] = useState<Date>(new Date());

  const lastTapTimeRef = useRef<number>(0);
  const lastTapDateRef = useRef<string | null>(null);

  // Utils
  const toKey = (d: Date) => d.toISOString().split('T')[0];
  const keysToDates = (keys: string[]) => keys.map(k => new Date(k));
  const uniqueSortedDates = (arr: Date[]) =>
    Array.from(new Set(arr.map(d => toKey(d)))).sort().map(s => new Date(s));

  const formatDate = (d: Date) => {
    const opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return d.toLocaleDateString(undefined, opts);
  };

  const isBetweenInclusive = (date: Date, start: Date, end: Date) => {
    const d = toKey(date);
    const s = toKey(start);
    const e = toKey(end);
    return d >= s && d <= e;
  };

  // --- Helpers para derivar starts, ovulación y fertilidad desde estimados

  // Extrae starts (fechas de inicio) de estimados: un día es start si su día-1 no está en estimados
  const extractStartsFromEstimados = (est: Date[]) => {
    if (!est || est.length === 0) return [];
    const keys = new Set(est.map(toKey));
    const sorted = [...est].sort((a,b) => a.getTime() - b.getTime());
    const starts: Date[] = [];
    for (const d of sorted) {
      const prev = new Date(d);
      prev.setDate(prev.getDate() - 1);
      if (!keys.has(toKey(prev))) starts.push(new Date(d));
    }
    return starts;
  };

  // Dado starts y duracionCiclo, calcula ovulation days y fertile windows (ov -4 .. ov)
  const deriveOvAndFertFromStarts = (starts: Date[], cicloLen: number) => {
    const ov: Date[] = [];
    const fert: Date[] = [];
    starts.forEach(s => {
      const ovDate = new Date(s);
      ovDate.setDate(ovDate.getDate() + (cicloLen - 14));
      ov.push(ovDate);
      for (let i = 4; i >= 0; i--) {
        const f = new Date(ovDate);
        f.setDate(f.getDate() - i);
        fert.push(f);
      }
      // incluir ovulación también
      fert.push(new Date(ovDate));
    });
    return {
      ovulation: uniqueSortedDates(ov),
      fertile: uniqueSortedDates(fert),
    };
  };

  // Filtra dates removiendo las que caen dentro de periodos reales
  const filterOutDatesInsideRealPeriods = (dates: Date[], realesArr: Date[]) => {
    if (!realesArr || realesArr.length === 0) return dates;
    const sorted = [...realesArr].sort((a,b)=>a.getTime()-b.getTime());
    const ranges: {start: Date, end: Date}[] = [];
    let rangeStart = sorted[0];
    let prev = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      const cur = sorted[i];
      const prevPlus1 = new Date(prev); prevPlus1.setDate(prevPlus1.getDate() + 1);
      if (toKey(cur) === toKey(prevPlus1)) {
        prev = cur; continue;
      } else {
        ranges.push({ start: rangeStart, end: prev });
        rangeStart = cur;
        prev = cur;
      }
    }
    ranges.push({ start: rangeStart, end: prev });
    return dates.filter(d => !ranges.some(r => isBetweenInclusive(d, r.start, r.end)));
  };

  // --- carga inicial y recálculos (merge-friendly)
  const cargarTodo = async (base?: Date, skipReales = false) => {
    const uid = auth().currentUser?.uid;
    if (!uid) return;

    try {
      const perfil: any = await obtenerPerfilUsuario(uid);
      const durP = perfil?.duracionPeriodo ?? duracionPeriodo;
      const durC = perfil?.duracionCiclo ?? duracionCiclo;
      setDuracionPeriodo(durP);
      setDuracionCiclo(durC);

      const fechaBase = base ? base : (perfil?.ultimaMenstruacion ? new Date(perfil.ultimaMenstruacion) : new Date());

      // starts estimados para CICLOS_MESES meses
      const starts: Date[] = predecirCiclosMenstruales(fechaBase, durP, CICLOS_MESES, durC);
      const nuevosEstimadosArr: Date[] = [];
      starts.forEach(sd => {
        for (let i = 0; i < durP; i++) {
          const d = new Date(sd);
          d.setDate(d.getDate() + i);
          nuevosEstimadosArr.push(d);
        }
      });

      // Merge-friendly: si base y skipReales, mantenemos prev estimados y unionamos
      if (base && skipReales) {
        setEstimados(prev => {
          const unionKeys = Array.from(new Set([...prev.map(toKey), ...nuevosEstimadosArr.map(toKey)])).sort();
          return keysToDates(unionKeys);
        });
      } else {
        setEstimados(nuevosEstimadosArr);
      }

      // Reales desde servidor salvo skipReales
      let currentReales = reales;
      if (!skipReales) {
        const diasReales = await obtenerDiasMenstruales(uid);
        currentReales = (diasReales || []).map((r: any) => new Date(r));
        setReales(currentReales);
      }

      // Nota: ov/fert se calculan en useEffect que observa estimados y reales
    } catch (e: any) {
      console.error(e);
      Alert.alert('Error', 'No se pudieron cargar los datos del ciclo.');
    }
  };

  useEffect(() => {
    cargarTodo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- useEffect central: cuando estimados o reales cambian, derivar ov/fert coherentes
  useEffect(() => {
    // derive starts from current estimados
    const starts = extractStartsFromEstimados(estimados);
    const { ovulation: ovD, fertile: fD } = deriveOvAndFertFromStarts(starts, duracionCiclo);

    // remove ov/fert that fall inside reales
    const ovFiltered = filterOutDatesInsideRealPeriods(ovD, reales);
    const fertFiltered = filterOutDatesInsideRealPeriods(fD, reales);

    setOvulacion(ovFiltered);
    setFertiles(fertFiltered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estimados, reales, duracionCiclo]);

  // --- marcado para calendar (solo fondos, sin puntos)
  const markedDates: Record<string, any> = {};
  const mergeMark = (key: string, patch: any) => {
    markedDates[key] = { ...(markedDates[key] || {}), ...patch };
  };

  // Estimados (rosado)
  estimados.forEach(d => {
    const key = toKey(d);
    mergeMark(key, {
      customStyles: {
        container: { backgroundColor: '#f8bbd0', borderRadius: 0 },
        text: { color: '#000' },
      },
      estimated: true,
    });
  });

  // Reales (rojo) — override y quita estimated flag
  reales.forEach(d => {
    const key = toKey(d);
    mergeMark(key, {
      customStyles: {
        container: { backgroundColor: '#e91e63', borderRadius: 0 },
        text: { color: '#fff' },
      },
      registered: true,
    });
    if (markedDates[key]?.estimated) delete markedDates[key].estimated;
  });

  // Selección temporal (borde)
  if (selected) {
    const existing = markedDates[selected] || {};
    mergeMark(selected, {
      customStyles: {
        ...((existing.customStyles as any) || {}),
        container: {
          ...(((existing.customStyles as any)?.container) || {}),
          borderColor: '#880e4f',
          borderWidth: 2,
          borderRadius: 0,
        },
        text: { ...(((existing.customStyles as any)?.text) || {}) },
      },
    });
  }

  // --- onMonthChange para sincronizar panel inferior con el mes visible
  const onMonthChange = (month: { year: number; month: number; timestamp?: number }) => {
    const d = new Date(month.year, month.month - 1, 1);
    setVisibleMonthDate(d);
  };

  // --- onDayPress con doble tap tolerante
  const onDayPress = (day: DateDataLocal) => {
    const key = day.dateString;
    const now = Date.now();

    if (lastTapDateRef.current === key && (now - lastTapTimeRef.current) <= DOUBLE_TAP_DELAY) {
      // doble tap confirmado
      setSelected('');
      Alert.alert(
        '¿Qué deseas registrar?',
        key,
        [
          { text: 'Inicio de período', onPress: () => registrarInicio(key) },
          { text: 'Fin de período',    onPress: () => registrarFin(key)    },
          { text: 'Añadir nota',       onPress: () => navigation.navigate('NotasScreen', { fecha: key }) },
          { text: 'Cancelar', style: 'cancel' },
        ],
        { cancelable: true }
      );
      lastTapDateRef.current = null;
      lastTapTimeRef.current = 0;
      return;
    }

    // primer tap
    lastTapDateRef.current = key;
    lastTapTimeRef.current = now;
    setSelected(key);

    // limpiamos si no llega segundo tap
    setTimeout(() => {
      if (lastTapDateRef.current === key && (Date.now() - lastTapTimeRef.current) >= DOUBLE_TAP_DELAY) {
        lastTapDateRef.current = null;
        lastTapTimeRef.current = 0;
        setSelected('');
      }
    }, DOUBLE_TAP_DELAY + 30);
  };

  // --- Registrar inicio: merge reales, eliminar estimados en rango, luego recalcular (cargarTodo merge)
  const registrarInicio = async (key: string) => {
    const uid = auth().currentUser?.uid;
    if (!uid) return;
    const fechaInicio = new Date(key);

    try {
      await guardarInicioPeriodo(uid, fechaInicio);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo registrar el inicio en el servidor.');
      return;
    }

    // nuevos reales segun duracionPeriodo
    const nuevosReales: Date[] = [];
    for (let i = 0; i < duracionPeriodo; i++) {
      const d = new Date(fechaInicio);
      d.setDate(d.getDate() + i);
      nuevosReales.push(d);
    }

    // merge Reales (mantener historial)
    setReales(prev => {
      const unionKeys = Array.from(new Set([...prev.map(toKey), ...nuevosReales.map(toKey)])).sort();
      return keysToDates(unionKeys);
    });

    // eliminar estimados que conflijan con bloque real
    const fechaFin = new Date(fechaInicio);
    fechaFin.setDate(fechaFin.getDate() + duracionPeriodo - 1);
    setEstimados(prev => prev.filter(eDate => !isBetweenInclusive(eDate, fechaInicio, fechaFin)));

    // recalcular estimados futuros y derivar ov/fert coherentes (merge)
    await cargarTodo(fechaInicio, true);

    Alert.alert('¡Listo!', 'Inicio de período registrado y calendario actualizado.');
  };

  // --- Registrar fin: extiende reales, recalcula
  const registrarFin = async (key: string) => {
    if (!reales.length) {
      Alert.alert('Atención', 'No hay un periodo en curso para registrar el fin.');
      return;
    }
    const uid = auth().currentUser?.uid;
    if (!uid) return;
    const fechaFin = new Date(key);
    try {
      await guardarFinPeriodo(uid, key, fechaFin);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo registrar el fin en el servidor.');
      return;
    }

    // extiende bloque real desde inicio conocido hasta fechaFin
    const inicio = reales[0];
    const arr: Date[] = [];
    let cur = new Date(inicio);
    while (cur <= fechaFin) {
      arr.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    setReales(prev => {
      const unionKeys = Array.from(new Set([...prev.map(toKey), ...arr.map(toKey)])).sort();
      return keysToDates(unionKeys);
    });

    // recalcular ov/fert desde nuevos reales y estimados actuales
    await cargarTodo();
    Alert.alert('¡Listo!', 'Fin de período registrado.');
  };

  // --- Panel inferior: ov/fert filtrado por mes visible
  const vmYear = visibleMonthDate.getFullYear();
  const vmMonth = visibleMonthDate.getMonth();

  const ovThisMonth = ovulacion.filter(d => d.getFullYear() === vmYear && d.getMonth() === vmMonth)
    .sort((a,b)=>a.getTime()-b.getTime());
  const fertThisMonth = fertiles.filter(d => d.getFullYear() === vmYear && d.getMonth() === vmMonth)
    .reduce((acc: Date[], cur) => {
      const key = toKey(cur);
      if (!acc.find(x => toKey(x) === key)) acc.push(cur);
      return acc;
    }, [])
    .sort((a,b)=>a.getTime()-b.getTime());

  const ovulationLabel = ovThisMonth.length ? formatDate(ovThisMonth[0]) : 'No estimada';

  return (
    <View style={styles.container}>
      <Image source={require('../assets/images/sakura3.jpg')} style={styles.bg} />
      <Text style={styles.title}>{i18n.t('calendarTitle')}</Text>

      <Calendar
        hideExtraDays={true}
        fixedHeight
        markingType="custom"
        markedDates={markedDates}
        onDayPress={onDayPress as any}
        onMonthChange={onMonthChange as any}
        theme={{
          todayTextColor:           '#e91e63',
          arrowColor:               '#e91e63',
          monthTextColor:           '#e91e63',
          textDayHeaderFontWeight:  '500',
          textDayFontWeight:        '500',
          textMonthFontWeight:      'bold',
        }}
        style={[styles.calendar, { height: 360 }]}
      />

      <ScrollView style={styles.infoPanel} contentContainerStyle={{ padding: 12 }}>
        <Text style={styles.infoTitle}>Fecha estimada de Ovulación de este mes</Text>
        <Text style={styles.infoValue}>{ovulationLabel}</Text>
        <View style={{ height: 12 }} />
        <Text style={styles.infoTitle}>Fechas estimadas de Fertilidad de este mes</Text>
        {fertThisMonth.length ? (
          fertThisMonth.map(d => <Text key={toKey(d)} style={styles.infoValue}>• {formatDate(d)}</Text>)
        ) : (
          <Text style={styles.infoValue}>No hay fechas estimadas este mes</Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container:   { flex: 1, padding: 24, backgroundColor: '#fff' },
  bg:          { ...StyleSheet.absoluteFillObject, resizeMode: 'cover', opacity: 0.4 },
  title:       { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 16, color: '#e91e63' },
  calendar:    { borderRadius: 10, elevation: 2 },
  infoPanel:   { marginTop: 16, backgroundColor: '#fff', borderRadius: 8 },
  infoTitle:   { fontWeight: '600', color: '#333', marginBottom: 6 },
  infoValue:   { fontSize: 16, color: '#444', marginBottom: 4 },
});

export default CalendarioScreen;
