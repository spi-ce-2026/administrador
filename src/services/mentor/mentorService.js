import { MENTORS } from '../../mocks/mentor/mentorsData';
import {
  CHANGE_REQUESTS,
  EXPIRED_MENTORSHIPS,
} from '../../mocks/mentor/mentorshipsData';

const USE_MOCK = false;

const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ||
  'https://uberhub-admin-service.onrender.com/api/v1'
).replace(/\/+$/, '');

let mockStore = [...MENTORS];
let mockChangeRequests = [...CHANGE_REQUESTS];
let mockExpiredMentorships = [...EXPIRED_MENTORSHIPS];

const DEFAULT_HEADERS = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

function formatInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function mapMentorFromApi(dto) {
  const name = dto.nome || dto.name || 'Mentor';
  const valorHoraFormatado =
    dto.valorHora != null
      ? `R$ ${Number(dto.valorHora).toFixed(2).replace('.', ',')}/h`
      : null;

  return {
    id: String(dto.id),
    mentorUuid: dto.mentorUuid || '',
    name,
    role: dto.cargo || dto.role || valorHoraFormatado || 'Mentor',
    initials: dto.initials || formatInitials(name),
    bio: dto.biografia || dto.bio || '',
    tags: Array.isArray(dto.tags)
      ? dto.tags.map((t) => (typeof t === 'string' ? t : t.nome))
      : [],
    link: dto.linkAgendamento || dto.link || '',
    status: dto.statusAprovacao || dto.status || 'PENDENTE',
    rejectionReason: dto.motivo || '',
    isExpandedDefault: false,
  };
}

function mapChangeRequestFromApi(dto) {
  return {
    id: String(dto.id),
    solicitacaoUuid: dto.solicitacaoUuid || '',
    mentoriaId: dto.mentoriaId != null ? String(dto.mentoriaId) : '',
    menteeName: dto.solicitanteNome || dto.mentoradoNome || 'Mentorado',
    currentMentorName: dto.mentorAtualNome || dto.mentorNome || 'Mentor Atual',
    reason: dto.justificativa || 'Sem justificativa informada.',
    createdAt: dto.criadaEmOrigem || dto.criadoEm || '',
    status: dto.statusAdmin || dto.status || 'PENDENTE',
    decisionReason: dto.motivoDecisao || '',
  };
}

function mapExpiredMentorshipFromApi(dto) {
  return {
    id: String(dto.id),
    mentoriaUuid: dto.mentoriaUuid || '',
    menteeName: dto.mentoradoNome || dto.menteeName || 'Mentorado',
    mentorName: dto.mentorNome || dto.mentorName || 'Mentor',
    createdAt: dto.dataCriacaoOrigem || dto.criadoEm || '',
    scheduledAt: dto.dataAgendada || null,
    status: dto.status || 'EXPIRADA',
  };
}

const mockDelay = (data) =>
  new Promise((resolve) => setTimeout(() => resolve(data), 150));

export const mentorService = {
  // GET /admin/mentors
  async getMentors() {
    if (USE_MOCK) return mockDelay([...mockStore]);

    try {
      const response = await fetch(`${API_URL}/admin/mentors`, {
        method: 'GET',
        headers: DEFAULT_HEADERS,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return Array.isArray(data) ? data.map(mapMentorFromApi) : [];
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em getMentors, usando mock:',
        error.message
      );
      return mockDelay([...mockStore]);
    }
  },

  // GET /admin/mentors/pending
  async getPendingMentors() {
    if (USE_MOCK) {
      return mockDelay(mockStore.filter((m) => m.status === 'PENDENTE'));
    }

    try {
      const response = await fetch(`${API_URL}/admin/mentors/pending`, {
        method: 'GET',
        headers: DEFAULT_HEADERS,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return Array.isArray(data) ? data.map(mapMentorFromApi) : [];
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em getPendingMentors, usando mock:',
        error.message
      );
      return mockDelay(mockStore.filter((m) => m.status === 'PENDENTE'));
    }
  },

  // POST /admin/mentors/{id}/approve -> { aprovado: true, motivo }
  async approveMentor(id, motivo = null) {
    const fallbackMock = () => {
      mockStore = mockStore.map((m) =>
        m.id === id ? { ...m, status: 'APROVADO', approvalNote: motivo } : m
      );
      return Promise.resolve({ id, status: 'APROVADO' });
    };

    if (USE_MOCK) return fallbackMock();

    try {
      const response = await fetch(`${API_URL}/admin/mentors/${id}/approve`, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({
          aprovado: true,
          motivo: motivo || null,
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em approveMentor, atualizando mock:',
        error.message
      );
      return fallbackMock();
    }
  },

  // POST /admin/mentors/{id}/approve -> { aprovado: false, motivo }
  async rejectMentor(id, motivo = '') {
    const fallbackMock = () => {
      mockStore = mockStore.map((m) =>
        m.id === id
          ? {
              ...m,
              status: 'REPROVADO',
              rejectionReason: motivo || 'Reprovado pelo administrador',
            }
          : m
      );
      return Promise.resolve({ id, status: 'REPROVADO' });
    };

    if (USE_MOCK) return fallbackMock();

    try {
      const response = await fetch(`${API_URL}/admin/mentors/${id}/approve`, {
        method: 'POST',
        headers: DEFAULT_HEADERS,
        body: JSON.stringify({
          aprovado: false,
          motivo: motivo || 'Reprovado pelo administrador',
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em rejectMentor, atualizando mock:',
        error.message
      );
      return fallbackMock();
    }
  },

  // GET /admin/mentorships/change-requests
  async getChangeRequests() {
    if (USE_MOCK) return mockDelay([...mockChangeRequests]);

    try {
      const response = await fetch(
        `${API_URL}/admin/mentorships/change-requests`,
        {
          method: 'GET',
          headers: DEFAULT_HEADERS,
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return Array.isArray(data) ? data.map(mapChangeRequestFromApi) : [];
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em getChangeRequests, usando mock:',
        error.message
      );
      return mockDelay([...mockChangeRequests]);
    }
  },

  // POST /admin/mentorships/change-requests/{id}/approve
  async handleChangeRequest(id, aprovado, motivo = null) {
    const fallbackMock = () => {
      mockChangeRequests = mockChangeRequests.filter((req) => req.id !== id);
      return Promise.resolve({ id, aprovado });
    };

    if (USE_MOCK) return fallbackMock();

    try {
      const response = await fetch(
        `${API_URL}/admin/mentorships/change-requests/${id}/approve`,
        {
          method: 'POST',
          headers: DEFAULT_HEADERS,
          body: JSON.stringify({
            aprovado,
            motivo: motivo || null,
          }),
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em handleChangeRequest, atualizando mock:',
        error.message
      );
      return fallbackMock();
    }
  },

  // GET /admin/mentorships/expired (Mentorias Expiradas > 7 dias sem agendamento)
  async getExpiredMentorships() {
    if (USE_MOCK) return mockDelay([...mockExpiredMentorships]);

    try {
      const response = await fetch(`${API_URL}/admin/mentorships/expired`, {
        method: 'GET',
        headers: DEFAULT_HEADERS,
      });

      if (response.status === 404) {
        return mockDelay([...mockExpiredMentorships]);
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return Array.isArray(data) ? data.map(mapExpiredMentorshipFromApi) : [];
    } catch (error) {
      console.warn(
        '[mentorService] API indisponível em getExpiredMentorships, usando mock:',
        error.message
      );
      return mockDelay([...mockExpiredMentorships]);
    }
  },
};