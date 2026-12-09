import { api } from './api';

// Integra com o AdminLogsController do uberhub-admin-service.
// Usa o cliente `api`, que lê EXPO_PUBLIC_API_BASE_URL e acrescenta /api/v1:
//   GET {EXPO_PUBLIC_API_BASE_URL}/api/v1/admin/logs?status=&servicoOrigem=&tipoEvento=&de=&ate=&page=&size=&sort=
// Retorna uma página do Spring: { content: [...], totalElements, totalPages, number, size, first, last, ... }
export const analyticsService = {
  // Lista os eventos processados (paginado).
  // status: 'PROCESSANDO' | 'PROCESSADO' | 'FALHA'
  // de / ate: 'AAAA-MM-DDTHH:mm:ss' (sem fuso)
  async listarEventos({
    status,
    servicoOrigem,
    tipoEvento,
    de,
    ate,
    page = 0,
    size = 20,
    sort,
  } = {}) {
    const filtros = { status, servicoOrigem, tipoEvento, de, ate, page, size, sort };
    const params = Object.fromEntries(
      Object.entries(filtros).filter(([, valor]) => valor !== undefined && valor !== null && valor !== '')
    );

    try {
      const { data } = await api.get('/admin/logs', { params });
      return data;
    } catch (e) {
      const status = e.response?.status;
      throw new Error(`Erro ao buscar eventos de analytics${status ? `: ${status}` : ''}`);
    }
  },
};
