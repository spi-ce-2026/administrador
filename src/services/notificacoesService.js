const ADMIN_API_URL =
  process.env.EXPO_PUBLIC_ADMIN_NOTIFICACOES_URL ||
  (process.env.EXPO_PUBLIC_API_BASE_URL
    ? `${process.env.EXPO_PUBLIC_API_BASE_URL}/notificacoes`
    : 'https://uberhub-admin-service.onrender.com/api/v1/notificacoes');

// Guarda em memória os últimos metadados (nomeMentor, motivo, etc.) por tipo de evento
const historicoDadosPorTipo = {};

export const notificacoesService = {
  async listar(usuarioUuid = null) {
    const url = usuarioUuid
      ? `${ADMIN_API_URL}/usuario/${usuarioUuid}`
      : ADMIN_API_URL;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro ao buscar notificações: ${response.status}`);
    }

    const lista = await response.json();

    // Ordena por data de criação crescente para casar com a ordem dos disparos recentes
    const ordenada = [...lista].sort(
      (a, b) => new Date(a.criadoEm || 0) - new Date(b.criadoEm || 0)
    );

    const contadoresPorTipo = {};

    return ordenada.map((item) => {
      const dadosDoBack =
        item.dados && Object.keys(item.dados).length > 0 ? item.dados : null;

      if (dadosDoBack) {
        return { ...item, dados: dadosDoBack };
      }

      const fila = historicoDadosPorTipo[item.tipoNotificacao] || [];
      const totalDoTipo = ordenada.filter(
        (x) => x.tipoNotificacao === item.tipoNotificacao
      ).length;
      const idxAtual = contadoresPorTipo[item.tipoNotificacao] || 0;
      contadoresPorTipo[item.tipoNotificacao] = idxAtual + 1;

      // Associa os últimos N itens desse tipo aos últimos N disparos feitos na tela
      const offsetNaFila = idxAtual - (totalDoTipo - fila.length);
      const dadosEmMemoria = offsetNaFila >= 0 ? fila[offsetNaFila] : null;

      return {
        ...item,
        dados: dadosEmMemoria || {},
      };
    });
  },

  async dispararEvento({
    eventoUuid = null,
    tipoNotificacao,
    usuarioDestinoUuid,
    dataHora = null,
    dados = {},
  }) {
    if (tipoNotificacao && dados && Object.keys(dados).length > 0) {
      if (!historicoDadosPorTipo[tipoNotificacao]) {
        historicoDadosPorTipo[tipoNotificacao] = [];
      }
      historicoDadosPorTipo[tipoNotificacao].push(dados);
    }

    // Garante que eventoUuid seja null ou um UUID válido (evita 400 Bad Request no Spring Boot)
    const uuidValido =
      typeof eventoUuid === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        eventoUuid
      )
        ? eventoUuid
        : null;

    const response = await fetch(ADMIN_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventoUuid: uuidValido,
        servicoOrigem: 'uberhub-admin-frontend',
        tipoNotificacao,
        usuarioDestinoUuid,
        dataHora,
        dados,
      }),
    });

    if (!response.ok) {
      throw new Error(`Erro ao disparar notificação: ${response.status}`);
    }
    return response.json();
  },
};