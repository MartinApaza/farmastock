import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'farmastock_access_token';

export type Rol = 'EDITOR' | 'LECTOR';
export type SesionGuardada = { token: string; rol: Rol };

async function leerSesion(): Promise<SesionGuardada | null> {
  const valor = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!valor) return null;
  // Las versiones anteriores solo guardaban el JWT de la cuenta de edición.
  if (!valor.startsWith('{')) return { token: valor, rol: 'EDITOR' };
  const sesion = JSON.parse(valor) as Partial<SesionGuardada>;
  if (!sesion.token || (sesion.rol !== 'EDITOR' && sesion.rol !== 'LECTOR')) return null;
  return { token: sesion.token, rol: sesion.rol };
}

/** SecureStore protege el token y su rol. La contraseña no se guarda. */
export const tokenStorage = {
  leerSesion,
  leer: async () => (await leerSesion())?.token ?? null,
  guardar: (sesion: SesionGuardada) => SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(sesion)),
  borrar: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};
