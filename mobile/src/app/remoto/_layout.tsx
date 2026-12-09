import { ActivityIndicator, View } from 'react-native';
import { Redirect, Stack, usePathname } from 'expo-router';
import { useAuth } from '../../state/AuthContext';
import { PALETTE } from '../../theme/palette';

/** Protege las pantallas remotas; el backend debe proteger TAMBIÉN cada endpoint. */
export default function RemoteLayout() {
  const { cargando, token, puedeEditar } = useAuth();
  const ruta = usePathname();
  if (cargando) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator /></View>;
  if (!token) return <Redirect href="/login" />;
  const requiereEdicion = /^\/remoto\/(clientes|ventas)\/(nuevo|editar)(\/|$)/.test(ruta) ||
    ruta === '/remoto/offline' || ruta.startsWith('/remoto/offline/');
  if (requiereEdicion && !puedeEditar) return <Redirect href="/remoto" />;
  return (
    <Stack screenOptions={{
      headerStyle: { backgroundColor: PALETTE.principal },
      headerTintColor: PALETTE.superficie,
      contentStyle: { backgroundColor: PALETTE.fondo },
    }}>
      <Stack.Screen name="index" options={{ title: 'Menú' }} />
      <Stack.Screen name="clientes/index" options={{ title: 'Clientes' }} />
      <Stack.Screen name="clientes/nuevo" options={{ title: 'Agregar cliente' }} />
      <Stack.Screen name="clientes/[id]" options={{ title: 'Detalle del cliente' }} />
      <Stack.Screen name="clientes/editar/[id]" options={{ title: 'Editar cliente' }} />
      <Stack.Screen name="ventas/index" options={{ title: 'Ventas' }} />
      <Stack.Screen name="ventas/nuevo" options={{ title: 'Nueva venta' }} />
      <Stack.Screen name="ventas/[id]" options={{ title: 'Detalle de la venta' }} />
      <Stack.Screen name="ventas/editar/[id]" options={{ title: 'Editar venta' }} />
      <Stack.Screen name="offline" options={{ title: 'Modo sin conexión' }} />
      <Stack.Screen name="offline/[id]" options={{ title: 'Editar sin conexión' }} />
      <Stack.Screen name="comprobantes" options={{ title: 'Comprobantes de venta' }} />
    </Stack>
  );
}
