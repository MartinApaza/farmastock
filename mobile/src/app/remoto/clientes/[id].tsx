import { useCallback, useState } from 'react';
import { Link, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../../../components/Boton';
import { EmptyState } from '../../../components/EmptyState';
import { VentaCard } from '../../../components/VentaCard';
import { nombreCompleto } from '../../../domain/farmaRules';
import { aFormularioCliente } from '../../../domain/validaciones';
import { mensajeDeError } from '../../../infra/http/apiClient';
import { clientesApi, type ClienteDto } from '../../../infra/http/clientesApi';
import { ventasApi, type VentaDto } from '../../../infra/http/ventasApi';
import { PALETTE } from '../../../theme/palette';
import { useAuth } from '../../../state/AuthContext';
import { leerIdPositivo } from '../../../utils/routeParams';

export default function DetalleClienteRemoto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { puedeEditar } = useAuth();
  const idNumerico = leerIdPositivo(id);
  const [cliente, setCliente] = useState<ClienteDto | null>(null);
  const [ventas, setVentas] = useState<VentaDto[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!idNumerico) { setError('ID incorrecto en la ruta.'); setCargando(false); return; }
    let activo = true;
    setCargando(true);
    // Relación 1:N: el detalle del padre consulta a sus hijos con GET /ventas?clienteId=
    Promise.all([clientesApi.obtener(idNumerico), ventasApi.listar(idNumerico)])
      .then(([c, v]) => { if (activo) { setCliente(c); setVentas(v); setError(''); } })
      .catch(e => { if (activo) setError(mensajeDeError(e)); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [idNumerico]));

  async function cambiarEstado() {
    if (!cliente || ocupado) return;
    setOcupado(true);
    try {
      setCliente(await clientesApi.editar(cliente.id, { ...aFormularioCliente(cliente), activo: !cliente.activo }, cliente.version));
    } catch (e) { Alert.alert('No se actualizó', mensajeDeError(e)); }
    finally { setOcupado(false); }
  }

  function eliminar() {
    if (!cliente) return;
    Alert.alert('Eliminar cliente', `¿Eliminar a ${nombreCompleto(cliente)}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => {
        // Si tiene ventas, el backend responde 409 y se muestra su mensaje.
        clientesApi.eliminar(cliente.id)
          .then(() => router.replace('/remoto/clientes'))
          .catch(e => Alert.alert('No fue posible eliminar', mensajeDeError(e)));
      } },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      {cargando && cliente?.id !== idNumerico && <ActivityIndicator />}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {cliente && cliente.id === idNumerico && (
        <>
          <Text style={styles.titulo}>{nombreCompleto(cliente)}</Text>
          <Text style={styles.dato}>N.º de cliente: {cliente.id} · Documento: {cliente.documento}</Text>
          <Text style={styles.dato}>Teléfono: {cliente.telefono || '—'} · Correo: {cliente.email || '—'}</Text>
          <Text style={styles.dato}>Estado: {cliente.activo ? 'ACTIVO' : 'INACTIVO'}</Text>
          {puedeEditar && (
            <>
              <Link href={{ pathname: '/remoto/clientes/editar/[id]', params: { id: String(cliente.id) } }} asChild>
                <Boton texto="Editar cliente" estilo={styles.primero} />
              </Link>
              <Boton texto={cliente.activo ? 'Inactivar cliente' : 'Activar cliente'}
                variante="secundario" onPress={() => void cambiarEstado()} deshabilitado={ocupado} />
              <Boton texto="Eliminar cliente" variante="peligro" onPress={eliminar} />
              <Text style={styles.nota}>Un cliente con ventas registradas no se puede eliminar.</Text>
            </>
          )}

          <Text style={styles.subtitulo}>Ventas del cliente: {ventas.length}</Text>
          {puedeEditar && cliente.activo && (
            <Link href={{ pathname: '/remoto/ventas/nuevo', params: { clienteId: String(cliente.id) } }} asChild>
              <Boton texto="+ Nueva venta" variante="secundario" estilo={styles.espacio} />
            </Link>
          )}
          {ventas.length
            ? ventas.map(v => (
              <Pressable key={v.id} accessibilityRole="link"
                onPress={() => router.push({ pathname: '/remoto/ventas/[id]', params: { id: String(v.id) } })}>
                <VentaCard venta={v} nombreCliente={nombreCompleto(cliente)} />
              </Pressable>
            ))
            : <EmptyState mensaje="Este cliente todavía no tiene ventas." />}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 20, paddingBottom: 45 },
  titulo: { fontSize: 24, fontWeight: '800', color: PALETTE.principal },
  subtitulo: { fontSize: 18, fontWeight: '800', color: PALETTE.principal, marginTop: 24, marginBottom: 6 },
  dato: { color: PALETTE.secundario, marginTop: 8 },
  nota: { color: PALETTE.secundario, marginTop: 10, fontSize: 13 },
  error: { color: PALETTE.peligro, marginBottom: 10 },
  primero: { marginTop: 18 },
  espacio: { marginBottom: 12 },
});
