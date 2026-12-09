import { Link, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../components/Boton';
import { useAuth } from '../state/AuthContext';
import { PALETTE } from '../theme/palette';

/** Inicio: prioriza operaciones persistentes en PostgreSQL y conserva el modo local de las guías. */
export default function Inicio() {
  const router = useRouter();
  const { token } = useAuth();
  const irARemoto = (ruta: '/remoto/clientes' | '/remoto/ventas') =>
    router.push(token ? ruta : '/login');

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>FarmaStock Mobile</Text>
      <Text style={styles.ayuda}>
        Administra los clientes y las ventas de tu farmacia.
      </Text>

      {!token && <Link href="/login" asChild><Boton texto="Iniciar sesión para continuar" variante="secundario" /></Link>}
      <Text style={styles.subtitulo}>Menú</Text>
      <Boton texto="Clientes" onPress={() => irARemoto('/remoto/clientes')} />
      <Boton texto="Ventas" onPress={() => irARemoto('/remoto/ventas')} />
      {token && <Link href="/remoto" asChild><Boton texto="Más opciones" variante="secundario" /></Link>}
      <Link href="/diagnostico" asChild><Boton texto="Estado de conexión" variante="secundario" /></Link>
      <Link href="/ayuda" asChild><Boton texto="Ayuda" variante="secundario" /></Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 50 },
  titulo: { fontSize: 26, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, lineHeight: 22, marginTop: 6 },
  subtitulo: { fontSize: 17, fontWeight: '800', color: PALETTE.principal, marginTop: 24 },
});
