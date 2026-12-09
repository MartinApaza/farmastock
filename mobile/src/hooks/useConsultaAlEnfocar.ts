import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { mensajeDeError } from '../infra/http/apiClient';

/** Recarga al volver a una lista. Una respuesta anterior nunca reemplaza la que está vigente. */
export function useConsultaAlEnfocar<T>(consultar: () => Promise<T>, inicial: T) {
  const [datos, setDatos] = useState(inicial);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const generacion = useRef(0);

  const cargar = useCallback(async () => {
    const actual = ++generacion.current;
    setCargando(true);
    setError('');
    try {
      const respuesta = await consultar();
      if (actual === generacion.current) setDatos(respuesta);
    } catch (e) {
      if (actual === generacion.current) setError(mensajeDeError(e));
    } finally {
      if (actual === generacion.current) setCargando(false);
    }
  }, [consultar]);

  useFocusEffect(useCallback(() => {
    void cargar();
    return () => { generacion.current++; };
  }, [cargar]));

  return { datos, cargando, error, cargar };
}
