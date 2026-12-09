const API_URL = 'https://uberhub-admin-service.onrender.com/api/v1';
const FORCE_MOCK = false;

let MOCK_TAGS = [
  { id: '11111111-e345-4b11-9a73-5f04a6b20001', tagUuid: '11111111-e345-4b11-9a73-5f04a6b20001', nome: 'Arquitetura de Software', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '22222222-e345-4b11-9a73-5f04a6b20002', tagUuid: '22222222-e345-4b11-9a73-5f04a6b20002', nome: 'Liderança Técnica', categoria: 'Soft Skill', status: 'ATIVA' },
  { id: '33333333-e345-4b11-9a73-5f04a6b20003', tagUuid: '33333333-e345-4b11-9a73-5f04a6b20003', nome: 'Java & Spring Boot', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '44444444-e345-4b11-9a73-5f04a6b20004', tagUuid: '44444444-e345-4b11-9a73-5f04a6b20004', nome: 'React & React Native', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '55555555-e345-4b11-9a73-5f04a6b20005', tagUuid: '55555555-e345-4b11-9a73-5f04a6b20005', nome: 'Banco de Dados SQL', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '66666666-e345-4b11-9a73-5f04a6b20006', tagUuid: '66666666-e345-4b11-9a73-5f04a6b20006', nome: 'Bancos NoSQL & MongoDB', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '77777777-e345-4b11-9a73-5f04a6b20007', tagUuid: '77777777-e345-4b11-9a73-5f04a6b20007', nome: 'DevOps & Docker', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '88888888-e345-4b11-9a73-5f04a6b20008', tagUuid: '88888888-e345-4b11-9a73-5f04a6b20008', nome: 'Cloud Computing (AWS/Azure)', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: '99999999-e345-4b11-9a73-5f04a6b20009', tagUuid: '99999999-e345-4b11-9a73-5f04a6b20009', nome: 'Testes Automatizados & QA', categoria: 'Hard Skill', status: 'ATIVA' },
  { id: 'aaaaaaaa-e345-4b11-9a73-5f04a6b20010', tagUuid: 'aaaaaaaa-e345-4b11-9a73-5f04a6b20010', nome: 'UI/UX & Acessibilidade', categoria: 'Design', status: 'ATIVA' },
  { id: 'bbbbbbbb-e345-4b11-9a73-5f04a6b20011', tagUuid: 'bbbbbbbb-e345-4b11-9a73-5f04a6b20011', nome: 'Metodologias Ágeis (Scrum/Kanban)', categoria: 'Gestão', status: 'ATIVA' },
  { id: 'cccccccc-e345-4b11-9a73-5f04a6b20012', tagUuid: 'cccccccc-e345-4b11-9a73-5f04a6b20012', nome: 'Comunicação Assertiva', categoria: 'Soft Skill', status: 'ATIVA' },
  { id: 'dddddddd-e345-4b11-9a73-5f04a6b20013', tagUuid: 'dddddddd-e345-4b11-9a73-5f04a6b20013', nome: 'Resolução de Problemas', categoria: 'Soft Skill', status: 'ATIVA' },
  { id: 'eeeeeeee-e345-4b11-9a73-5f04a6b20014', tagUuid: 'eeeeeeee-e345-4b11-9a73-5f04a6b20014', nome: 'Gestão de Tempo & Produtividade', categoria: 'Soft Skill', status: 'ATIVA' },
  { id: 'ffffffff-e345-4b11-9a73-5f04a6b20015', tagUuid: 'ffffffff-e345-4b11-9a73-5f04a6b20015', nome: 'Preparação para Entrevistas', categoria: 'Carreira', status: 'ATIVA' },
  { id: '00000000-e345-4b11-9a73-5f04a6b20016', tagUuid: '00000000-e345-4b11-9a73-5f04a6b20016', nome: 'Code Review & Boas Práticas', categoria: 'Hard Skill', status: 'INATIVA' },
];

const normalizarTag = (tag) => {
  const identificador = tag.tagUuid || tag.tagId || tag.uuid || tag.id;
  return {
    ...tag,
    id: identificador,
    tagUuid: identificador,
  };
};

export const buscarTags = async () => {
  if (FORCE_MOCK) return [...MOCK_TAGS];
  try {
    const response = await fetch(`${API_URL}/admin/tags`);
    if (!response.ok) {
      const detalhe = await response.text();
      throw new Error(`HTTP ${response.status}: ${detalhe}`);
    }
    const dados = await response.json();
    console.log('Exemplo de tag vinda do Render:', dados[0]);
    return dados.map(normalizarTag);
  } catch (error) {
    console.warn('Render indisponível, usando mock:', error.message);
    return [...MOCK_TAGS];
  }
};

export const criarTag = async (novaTag) => {
  const mockCriar = () => {
    const uuid = crypto.randomUUID ? crypto.randomUUID() : `mock-${Date.now()}`;
    const criada = {
      id: uuid,
      tagUuid: uuid,
      status: 'ATIVA',
      ...novaTag,
    };
    MOCK_TAGS = [criada, ...MOCK_TAGS];
    return criada;
  };

  if (FORCE_MOCK) return mockCriar();
  try {
    const payload = {
      status: 'ATIVA',
      ...novaTag,
    };
    const response = await fetch(`${API_URL}/admin/tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const detalhe = await response.text();
      throw new Error(`HTTP ${response.status}: ${detalhe}`);
    }
    const criada = await response.json();
    return normalizarTag(criada);
  } catch (error) {
    console.warn('Render indisponível, criando no mock:', error.message);
    return mockCriar();
  }
};

export const atualizarTag = async (tagId, dadosAtualizados) => {
  const mockAtualizar = () => {
    MOCK_TAGS = MOCK_TAGS.map((tag) =>
      tag.id === tagId ? { ...tag, ...dadosAtualizados } : tag
    );
    return MOCK_TAGS.find((tag) => tag.id === tagId);
  };

  if (FORCE_MOCK) return mockAtualizar();
  try {
    const response = await fetch(`${API_URL}/admin/tags/${tagId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosAtualizados),
    });
    if (!response.ok) {
      const detalhe = await response.text();
      throw new Error(`HTTP ${response.status}: ${detalhe}`);
    }
    const atualizada = await response.json();
    return normalizarTag(atualizada);
  } catch (error) {
    console.warn('Render indisponível, atualizando no mock:', error.message);
    return mockAtualizar();
  }
};

export const removerTag = async (tagId) => {
  const mockRemover = () => {
    MOCK_TAGS = MOCK_TAGS.filter((tag) => tag.id !== tagId);
    return true;
  };

  if (FORCE_MOCK) return mockRemover();
  try {
    const response = await fetch(`${API_URL}/admin/tags/${tagId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const detalhe = await response.text();
      throw new Error(`HTTP ${response.status}: ${detalhe}`);
    }
    return true;
  } catch (error) {
    console.warn('Render indisponível, removendo no mock:', error.message);
    return mockRemover();
  }
};