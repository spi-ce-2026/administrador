const API_URL = 'https://flanking-overvalue-handcart.ngrok-free.dev/admin/tags';

const headers = {
  'Content-Type': 'application/json',
  'ngrok-skip-browser-warning': 'true',
};

function normalizarTag(item) {
  return {
    id: item.tagUuid || item.id,
    nome: item.nome || '',
    categoria: item.categoria || 'Geral',
    status: item.status || 'ATIVA',
    mentoresCount: item.mentoresCount ?? 0,
    matchesMes: item.matchesMes ?? 0,
    mentores: item.mentores ?? [],
  };
}

export async function buscarTags() {
  const response = await fetch(API_URL, { method: 'GET', headers });
  if (!response.ok) throw new Error('Erro ao carregar tags do servidor.');
  const dados = await response.json();
  return Array.isArray(dados) ? dados.map(normalizarTag) : [];
}

export async function criarTag({ nome, categoria }) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      nome,
      categoria,
      status: 'ATIVA',
    }),
  });
  if (!response.ok) throw new Error('Erro ao criar tag.');
  const criada = await response.json();
  return normalizarTag(criada);
}

export async function atualizarTag(tagUuid, { nome, categoria }) {
  const response = await fetch(`${API_URL}/${tagUuid}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      nome,
      categoria,
      status: 'ATIVA',
    }),
  });
  if (!response.ok) throw new Error('Erro ao atualizar tag.');
  const atualizada = await response.json();
  return normalizarTag(atualizada);
}

export async function removerTag(tagUuid) {
  const response = await fetch(`${API_URL}/${tagUuid}`, {
    method: 'DELETE',
    headers,
  });
  if (!response.ok) throw new Error('Erro ao remover tag.');
}
