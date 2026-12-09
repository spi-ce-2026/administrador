import { api, esperar, USE_MOCK } from './api';
import { dashboardAnalyticsMock } from '../mocks/dashboard/dashboard';
import { montarAnalyticsDoBack } from '../utils/metrics';

// GET /admin/dashboard?period=month|quarter|year
// Traz os números do painel + o bloco "analytics".
// O back-end manda as 4 métricas soltas (taxaConclusao, npsMentores...) e ainda ignora o period;
// aqui elas viram o bloco "analytics" que o Dashboard e a tela de Analytics usam.
export async function buscarDashboard({ periodo = 'month' } = {}) {
  if (!USE_MOCK) {
    const { data } = await api.get('/admin/dashboard', { params: { period: periodo } });
    return { ...data, analytics: data.analytics ?? montarAnalyticsDoBack(data) };
  }

  await esperar(500);
  return dashboardAnalyticsMock(periodo);
}
