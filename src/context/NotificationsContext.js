import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificacoesService } from '../services/notificacoesService';

const NotificationsContext = createContext();

// Mapeia os tipos do Back-End Java para os tipos/textos visuais da NotificationsScreen
const MAPA_TIPOS = {
  MENTOR_APROVADO: {
    type: 'mentor_approved',
    title: 'Perfil Aprovado!',
    message: 'Cadastro como mentor foi aprovado na plataforma.',
    deepLink: '/mentores',
  },
  MENTOR_REPROVADO: {
    type: 'expired',
    title: 'Perfil Reprovado',
    message: 'Solicitação de cadastro como mentor foi reprovada.',
    deepLink: '/mentores',
  },
  TROCA_MENTOR_APROVADA: {
    type: 'mentoria_atribuida',
    title: 'Troca de Mentor Aprovada',
    message: 'Solicitação de troca aprovada. Novo matchmaking iniciado.',
    deepLink: '/mentorias',
  },
  TROCA_MENTOR_REPROVADA: {
    type: 'expired',
    title: 'Troca de Mentor Recusada',
    message: 'A solicitação de troca de mentor não foi aprovada.',
    deepLink: '/mentorias',
  },
  SESSAO_CONCLUIDA: {
    type: 'feedback',
    title: 'Sessão Concluída!',
    message: 'Uma sessão de mentoria foi finalizada com sucesso.',
    deepLink: '/mentorias',
  },
  NOVA_MENTORIA_ATRIBUIDA: {
    type: 'mentoria_atribuida',
    title: 'Nova Mentoria Atribuída',
    message: 'Uma nova mentoria foi atribuída na plataforma.',
    deepLink: '/mentorias',
  },
  MENTORIA_AGENDADA: {
    type: 'mentoria_agendada',
    title: 'Mentoria Agendada',
    message: 'Sessão de mentoria agendada com sucesso.',
    deepLink: '/mentorias',
  },
  LEMBRETE_SESSAO_24H: {
    type: 'reminder_24h',
    title: 'Lembrete de Mentoria (24h)',
    message: 'Sua sessão de mentoria acontecerá em 24 horas.',
    deepLink: '/mentorias',
  },
  LEMBRETE_SESSAO_1H: {
    type: 'reminder_1h',
    title: 'Sua Mentoria Começa em 1 Hora!',
    message: 'Prepare-se: sua sessão de mentoria começa em 1 hora.',
    deepLink: '/mentorias',
  },
  MENTORIA_EXPIRADA: {
    type: 'expired',
    title: 'Mentoria Expirada',
    message: 'Mentoria expirou após 7 dias sem agendamento.',
    deepLink: '/mentores',
  },
  FEEDBACK_DISPONIVEL: {
    type: 'feedback',
    title: 'Feedback Disponível',
    message: 'Sessão concluída! Avalie como foi a experiência.',
    deepLink: '/mentorias',
  },
  VOUCHER_DISPONIVEL: {
    type: 'voucher',
    title: 'Novo Voucher Disponível!',
    message: 'Novo voucher de benefício disponível no UberHub.',
    deepLink: '/vouchers',
  },
};

function adaptarDtoParaTela(dto) {
  const config = MAPA_TIPOS[dto.tipoNotificacao] || {
    type: 'info',
    title: dto.tipoNotificacao || 'Notificação UberHub',
    message: 'Nova atualização registrada na plataforma.',
    deepLink: '/mentores',
  };

  let mensagemFinal = config.message;
  const dados = dto.dados || {};

  if (dto.tipoNotificacao === 'MENTOR_APROVADO' && dados.nomeMentor) {
    mensagemFinal = `O mentor ${dados.nomeMentor} foi aprovado na plataforma.`;
  } else if (dto.tipoNotificacao === 'MENTOR_REPROVADO') {
    const quem = dados.nomeMentor ? `O mentor ${dados.nomeMentor}` : 'O cadastro do mentor';
    const motivo = dados.motivo ? ` Motivo: ${dados.motivo}` : '';
    mensagemFinal = `${quem} foi reprovado.${motivo}`;
  } else if (
    (dto.tipoNotificacao === 'TROCA_MENTOR_APROVADA' ||
      dto.tipoNotificacao === 'TROCA_MENTOR_REPROVADA') &&
    dados.motivo
  ) {
    mensagemFinal = `${config.message} Motivo: ${dados.motivo}`;
  }

  return {
    id: dto.notificacaoUuid || String(Math.random()),
    type: config.type,
    title: config.title,
    message: mensagemFinal,
    createdAt: dto.criadoEm || dto.dataEnvio || new Date().toISOString(),
    read: false,
    deepLink: config.deepLink,
    statusEnvio: dto.status,
  };
}

export function NotificationsProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const carregarNotificacoes = useCallback(async () => {
    try {
      setLoading(true);
      const listaDto = await notificacoesService.listar();
      // Ordena da mais recente para a mais antiga
      const adaptadas = listaDto
        .map(adaptarDtoParaTela)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setItems((prev) => {
        // Mantém o status "lida" (read: true) das notificações já abertas na sessão atual
        const idsLidas = new Set(prev.filter((n) => n.read).map((n) => n.id));
        return adaptadas.map((item) =>
          idsLidas.has(item.id) ? { ...item, read: true } : item
        );
      });
    } catch (error) {
      console.error('Falha ao carregar notificações do back-end:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregarNotificacoes();

    // Atualiza automaticamente a cada 15 segundos para capturar novos eventos e lembretes do @Scheduled
    const intervalo = setInterval(() => {
      carregarNotificacoes();
    }, 15000);

    return () => clearInterval(intervalo);
  }, [carregarNotificacoes]);

  const addNotification = async ({
    type = 'mentor_approved',
    tipoNotificacao = 'MENTOR_APROVADO',
    usuarioDestinoUuid = '123e4567-e89b-12d3-a456-426614174000',
    dataHora = null,
    title,
    message,
    deepLink = '/mentores',
    target = null,
  }) => {
    const nova = {
      id: Date.now().toString(),
      type,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      deepLink,
      target,
    };
    setItems((prev) => [nova, ...prev]);

    try {
      await notificacoesService.dispararEvento({
        tipoNotificacao,
        usuarioDestinoUuid,
        dataHora,
      });
      await carregarNotificacoes();
    } catch (error) {
      console.error('Erro ao salvar notificação no back-end:', error);
    }
  };

  const markRead = (id) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAllRead = () =>
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  return (
    <NotificationsContext.Provider
      value={{
        items,
        loading,
        recarregar: carregarNotificacoes,
        carregarNotificacoes,
        addNotification,
        markRead,
        markAllRead,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}