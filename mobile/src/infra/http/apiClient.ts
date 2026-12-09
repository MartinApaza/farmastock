import { tokenStorage } from '../../security/tokenStorage';

/** URL de Render por defecto para Expo Go y la APK; puede sobreescribirse con EXPO_PUBLIC_API_URL. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://farmastock-backend.onrender.com/api').replace(/\/+$/, '');

/** Error con el formato ErrorResponse del backend: status, message y fieldErrors. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Mensaje listo para mostrar: incluye los errores por campo que envía Spring Boot (HTTP 400). */
export function mensajeDeError(error: unknown): string {
  if (error instanceof ApiError) {
    const campos = Object.entries(error.fieldErrors).map(([campo, msg]) => `${campo}: ${msg}`);
    return campos.length ? `${error.message}\n${campos.join('\n')}` : error.message;
  }
  return error instanceof Error ? error.message : 'Error inesperado';
}

// Cuando el backend responde 401 con un token guardado, la sesión ya no sirve.
let alExpirarSesion: (() => void) | null = null;
export function registrarSesionExpirada(callback: (() => void) | null): void {
  alExpirarSesion = callback;
}

export function leerErrorResponse(status: number, datos: unknown): ApiError {
  const objeto = datos && typeof datos === 'object' ? (datos as Record<string, unknown>) : {};
  const mensaje = typeof objeto.message === 'string' && objeto.message ? objeto.message : `Respuesta HTTP ${status}`;
  const campos = objeto.fieldErrors && typeof objeto.fieldErrors === 'object'
    ? Object.fromEntries(Object.entries(objeto.fieldErrors as Record<string, unknown>).map(([k, v]) => [k, String(v)]))
    : {};
  return new ApiError(status, mensaje, campos);
}

/** Incluye Bearer si existe token. Nunca enviar tokens a dominios externos. */
export async function apiRequest<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  if (!ruta.startsWith('/')) throw new Error('La ruta debe comenzar con /');
  const token = await tokenStorage.leer();
  const controller = new AbortController();
  // Render Free puede tardar más de 50 s en despertar tras un periodo inactivo.
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    });
    const texto = await respuesta.text();
    let datos: unknown = null;
    if (texto) {
      try { datos = JSON.parse(texto); }
      catch {
        if (respuesta.ok) throw new ApiError(502, 'El servidor no envió JSON válido.');
      }
    }
    if (!respuesta.ok) {
      if (respuesta.status === 401 && token && ruta !== '/auth/login') {
        if (await tokenStorage.leer() === token) {
          await tokenStorage.borrar();
          alExpirarSesion?.();
        }
        throw new ApiError(401, 'Tu sesión expiró o no es válida. Inicia sesión de nuevo.');
      }
      throw leerErrorResponse(respuesta.status, datos);
    }
    return datos as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('El servidor no respondió en 90 segundos. Espera un momento y vuelve a intentar.');
    }
    const detalle = error instanceof Error && error.message ? ` (${error.message})` : '';
    throw new Error(`Error de conexión con ${API_URL}. Comprueba que el teléfono tenga internet.${detalle}`);
  } finally {
    clearTimeout(timeout);
  }
}

export function jsonBody(datos: unknown): RequestInit {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) };
}
