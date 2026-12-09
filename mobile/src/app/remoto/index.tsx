import { Link, useRouter } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../../components/Boton';
import { useAuth } from '../../state/AuthContext';
import { PALETTE } from '../../theme/palette';

export default function AreaRemota() {
  const router = useRouter();
  const { logout, puedeEditar } = useAuth();

  async function salir() {
    try {
      await logout();
      router.replace('/login');
    } catch (e) {
      Alert.alert('Error al cerrar sesión', e instanceof Error ? e.message : 'Error');
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Tu farmacia</Text>
      <Text style={styles.ayuda}>{puedeEditar ? 'Administra tus clientes y ventas.' : 'Tu cuenta tiene acceso de solo consulta.'}</Text>
      <Link href="/remoto/clientes" asChild><Boton texto="Clientes" /></Link>
      <Link href="/remoto/ventas" asChild><Boton texto="Ventas" /></Link>
      {puedeEditar && <Link href="/remoto/offline" asChild><Boton texto="Trabajar sin conexión" variante="secundario" /></Link>}
      <Link href="/remoto/comprobantes" asChild><Boton texto="Comprobantes de venta" variante="secundario" /></Link>
      <Link href="/" asChild><Boton texto="Volver al inicio" variante="secundario" estilo={styles.separado} /></Link>
      <Boton texto="Cerrar sesión" variante="peligro" onPress={() => void salir()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, lineHeight: 23, marginVertical: 12 },
  separado: { marginTop: 24 },
});
