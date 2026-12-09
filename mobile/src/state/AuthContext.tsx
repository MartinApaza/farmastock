import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest, jsonBody, registrarSesionExpirada } from '../infra/http/apiClient';
import { tokenStorage, type Rol, type SesionGuardada } from '../security/tokenStorage';

/** Respuesta de POST /api/auth/login del backend FarmaStock. */
type LoginResponse = { accessToken: string; tokenType: string; expiresIn: number; rol?: Rol };

type AuthState = {
  token: string | null;
  puedeEditar: boolean;
  cargando: boolean;
  login: (usuario: string, contrasena: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<SesionGuardada | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    tokenStorage.leerSesion().then(setSesion).catch(() => setSesion(null)).finally(() => setCargando(false));
    // Si el backend responde 401, apiClient borra el token y avisa aquí: el área remota vuelve al login.
    registrarSesionExpirada(() => setSesion(null));
    return () => registrarSesionExpirada(null);
  }, []);

  async function login(usuario: string, contrasena: string) {
    const respuesta = await apiRequest<LoginResponse>('/auth/login', {
      method: 'POST', ...jsonBody({ username: usuario.trim(), password: contrasena }),
    });
    const nueva = { token: respuesta.accessToken, rol: respuesta.rol ?? 'EDITOR' } satisfies SesionGuardada;
    await tokenStorage.guardar(nueva);
    setSesion(nueva);
  }

  async function logout() {
    await tokenStorage.borrar();
    setSesion(null);
  }

  return (
    <AuthContext.Provider value={{ token: sesion?.token ?? null, puedeEditar: sesion?.rol === 'EDITOR', cargando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('No existe AuthProvider en _layout.tsx');
  return contexto;
}
