import { useMemo, useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Boton } from '../../../components/Boton';
import { EmptyState } from '../../../components/EmptyState';
import { VentaCard } from '../../../components/VentaCard';
import { nombreCompleto, totalConfirmado } from '../../../domain/farmaRules';
import { useConsultaAlEnfocar } from '../../../hooks/useConsultaAlEnfocar';
import { clientesApi, type ClienteDto } from '../../../infra/http/clientesApi';
import { ventasApi, type VentaDto } from '../../../infra/http/ventasApi';
import type { EstadoVenta } from '../../../models/farma';
import { PALETTE } from '../../../theme/palette';
import { useAuth } from '../../../state/AuthContext';
import { formatBs } from '../../../utils/format';

const FILTROS: (EstadoVenta | 'TODAS')[] = ['TODAS', 'BORRADOR', 'CONFIRMADA', 'ANULADA'];
type DatosLista = { ventas: VentaDto[]; clientes: ClienteDto[] };

async function consultarVentas(): Promise<DatosLista> {
  const [ventas, clientes] = await Promise.all([ventasApi.listar(), clientesApi.listar()]);
  return { ventas, clientes };
}

export default function VentasRemotas() {
  const router = useRouter();
  const { puedeEditar } = useAuth();
  const { datos: { ventas, clientes }, error, cargando, cargar } =
    useConsultaAlEnfocar(consultarVentas, { ventas: [], clientes: [] });
  const [filtro, setFiltro] = useState<EstadoVenta | 'TODAS'>('TODAS');

  const visibles = useMemo(
    () => ventas.filter(v => filtro === 'TODAS' || v.estado === filtro).sort((a, b) => b.id - a.id),
    [ventas, filtro],
  );
  const nombres = useMemo(() => new Map(clientes.map(c => [c.id, nombreCompleto(c)])), [clientes]);
  const total = useMemo(() => totalConfirmado(ventas), [ventas]);

  return (
    <FlatList
      data={visibles}
      keyExtractor={v => String(v.id)}
      contentContainerStyle={styles.contenido}
      ListHeaderComponent={
        <View>
          <Text style={styles.titulo}>Ventas</Text>
          <Text style={styles.ayuda}>Total confirmado: {formatBs(total)}</Text>
          {puedeEditar && <Link href="/remoto/ventas/nuevo" asChild><Boton texto="+ Nueva venta" /></Link>}
          <Boton texto="↻ Recargar" variante="secundario" onPress={() => void cargar()} deshabilitado={cargando} />
          <View style={styles.filtros}>
            {FILTROS.map(f => (
              <Pressable key={f} accessibilityRole="button" accessibilityState={{ selected: filtro === f }}
                onPress={() => setFiltro(f)} style={[styles.chip, filtro === f && styles.chipActivo]}>
                <Text style={[styles.chipTexto, filtro === f && styles.chipTextoActivo]}>{f}</Text>
              </Pressable>
            ))}
          </View>
          {cargando && <ActivityIndicator style={styles.espacio} />}
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable accessibilityRole="link"
          onPress={() => router.push({ pathname: '/remoto/ventas/[id]', params: { id: String(item.id) } })}>
          <VentaCard venta={item} nombreCliente={nombres.get(item.clienteId) ?? `Cliente #${item.clienteId}`} />
        </Pressable>
      )}
      ListEmptyComponent={!cargando && !error ? <EmptyState mensaje="No hay ventas remotas con ese filtro." /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 45 },
  titulo: { fontSize: 22, fontWeight: '800', color: PALETTE.principal },
  ayuda: { color: PALETTE.secundario, marginTop: 6 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: PALETTE.acentoClaro },
  chipActivo: { backgroundColor: PALETTE.principal },
  chipTexto: { color: PALETTE.principal, fontWeight: '700', fontSize: 12 },
  chipTextoActivo: { color: '#fff' },
  espacio: { marginVertical: 10 },
  error: { color: PALETTE.peligro, marginVertical: 8 },
});
