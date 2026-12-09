import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Boton } from '../components/Boton';
import { ReturnButton } from '../components/ReturnButton';
import { useAuth } from '../state/AuthContext';
import { PALETTE } from '../theme/palette';

/** Ruta /ayuda : objetivos de la práctica y errores controlados. */
export default function AyudaScreen() {
  const { token } = useAuth();
  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <ReturnButton destinoSiNoHayHistorial="/" />
      <Text style={styles.titulo}>¿Qué estamos practicando?</Text>
      <Text style={styles.subtitulo}>Ejercicios de defensa</Text>
      <Text style={styles.parrafo}>
        Estos ejercicios usan datos de ejemplo y sus cambios se borran al reiniciar la app.
      </Text>
      <Link href="/clientes" asChild><Boton texto="Practicar con clientes" variante="secundario" /></Link>
      <Link href="/ventas" asChild><Boton texto="Practicar con ventas" variante="secundario" /></Link>
      <Text style={styles.subtitulo}>Reglas de negocio que verás</Text>
      <Text style={styles.parrafo}>• Una venta nace BORRADOR; solo un borrador se edita o elimina.</Text>
      <Text style={styles.parrafo}>• Confirmar exige un cliente activo. Una venta CONFIRMADA solo puede anularse con motivo.</Text>
      <Text style={styles.parrafo}>• Un cliente con ventas no se elimina: se inactiva y conserva su historial.</Text>
      <Text style={styles.parrafo}>• El documento del cliente es único y se guarda en mayúsculas.</Text>

      <Text style={styles.subtitulo}>Laboratorio: rutas con datos inexistentes</Text>
      <Text style={styles.parrafo}>
        Abre una ruta válida con un ID que no existe. La app debe mostrar un mensaje, no cerrarse.
      </Text>
      <Link href={{ pathname: '/clientes/[id]', params: { id: '999' } }} asChild>
        <Boton texto="Probar cliente 999" variante="secundario" />
      </Link>
      <Link href={{ pathname: '/ventas/[id]', params: { id: 'abc' } }} asChild>
        <Boton texto="Probar venta con ID inválido" variante="secundario" />
      </Link>
      {token && (
        <Link href={{ pathname: '/remoto/ventas/[id]', params: { id: '9007199254740991' } }} asChild>
          <Boton texto="Probar venta no encontrada en el servidor" variante="secundario" />
        </Link>
      )}
      <Text style={styles.nota}>
        Estos botones son solo para pruebas didácticas. No aparecen en una aplicación empresarial terminada.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenido: { padding: 18, paddingBottom: 40 },
  titulo: { marginTop: 8, fontSize: 23, fontWeight: '800', color: PALETTE.principal },
  subtitulo: { marginTop: 25, fontSize: 18, fontWeight: '800', color: PALETTE.principal },
  parrafo: { marginTop: 10, lineHeight: 23, color: PALETTE.secundario },
  nota: { marginTop: 20, lineHeight: 21, color: PALETTE.acento, fontSize: 13 },
});
