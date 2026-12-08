const ADMIN_API_URL =
  process.env.EXPO_PUBLIC_ADMIN_NOTIFICACOES_URL || 'http://localhost:8085/api/v1/notificacoes';

export const notificacoesService = {
  // Busca todas as notificações (ou por usuário se passar usuarioUuid)
  async listar(usuarioUuid = null) {
    const url = usuarioUuid
      ? `${ADMIN_API_URL}/usuario/${usuarioUuid}`
      : ADMIN_API_URL;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro ao buscar notificações: ${response.status}`);
    }
    return response.json();
  },

  // Dispara um novo evento de notificação para o Back-End (salva no MySQL + agenda lembretes)
  async dispararEvento({
    eventoUuid = null,
    tipoNotificacao,
    usuarioDestinoUuid,
    dataHora = null,
    dados = {},
  }) {
    const response = await fetch(ADMIN_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventoUuid,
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