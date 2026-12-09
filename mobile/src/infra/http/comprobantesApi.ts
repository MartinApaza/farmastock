import { API_URL, apiRequest } from './apiClient';

export type ComprobanteRespuesta = { filename: string; size: number; ventaId: number; contentType: string };

/** URL para ver el comprobante guardado (necesita la cabecera Authorization si la seguridad está activa). */
export const urlComprobante = (ventaId: number): string => `${API_URL}/ventas/${ventaId}/comprobante`;

/**
 * Sube la foto del comprobante de una venta (multipart, campo «foto»).
 * React Native envía el archivo con uri, name y type; NO definir Content-Type multipart manualmente.
 */
export async function enviarComprobante(
  ventaId: number, uri: string, mimeType = 'image/jpeg',
): Promise<ComprobanteRespuesta> {
  const extension = mimeType === 'image/png' ? 'png' : 'jpg';
  const formulario = new FormData();
  formulario.append('foto', { uri, name: `venta_${ventaId}.${extension}`, type: mimeType } as unknown as Blob);
  return apiRequest<ComprobanteRespuesta>(`/ventas/${ventaId}/comprobante`, {
    method: 'POST', body: formulario,
  });
}
