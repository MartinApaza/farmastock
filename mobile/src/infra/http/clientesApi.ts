import { apiRequest, jsonBody } from './apiClient';
import type { ClienteFormValue } from '../../domain/validaciones';
import type { Cliente } from '../../models/farma';

/** DTO remoto = ClienteResponse del backend: id, nombre, apellido, documento, telefono, email, activo. */
export type ClienteDto = Cliente & { version?: number };

export const clientesApi = {
  listar: () => apiRequest<ClienteDto[]>('/clientes'),
  obtener: (id: number) => apiRequest<ClienteDto>(`/clientes/${id}`),
  crear: (valor: ClienteFormValue) => apiRequest<ClienteDto>('/clientes', { method: 'POST', ...jsonBody(valor) }),
  editar: (id: number, valor: ClienteFormValue, version?: number) =>
    apiRequest<ClienteDto>(`/clientes/${id}`, { method: 'PUT', ...jsonBody({ ...valor, version }) }),
  eliminar: (id: number) => apiRequest<void>(`/clientes/${id}`, { method: 'DELETE' }),
};
