// Função para fazer logout
function logout() {
  if (confirm('Tem certeza que deseja sair?')) {
    window.location.href = '/logout';
  }
}

// Função para carregar influencers dinamicamente
async function loadInfluencers(guildId) {
  try {
    const response = await fetch(`/api/influencers/${guildId}`);
    if (!response.ok) throw new Error('Erro ao carregar influencers');
    
    const influencers = await response.json();
    renderInfluencers(influencers);
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao carregar influencers: ' + error.message);
  }
}

// Função para renderizar influencers na tabela
function renderInfluencers(influencers) {
  const tbody = document.querySelector('.influencers-table tbody');
  if (!tbody) return;

  tbody.innerHTML = '';
  
  if (!influencers || influencers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">Nenhum influencer encontrado</td></tr>';
    return;
  }

  influencers.forEach(inf => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${inf.username || 'Desconhecido'}</td>
      <td>${inf.id}</td>
      <td>${new Date(inf.created_at * 1000).toLocaleDateString('pt-BR')}</td>
      <td><a href="#" class="btn btn-small">Ver Detalhes</a></td>
    `;
    tbody.appendChild(row);
  });
}

// Função para obter estatísticas de um influencer
async function getInfluencerStats(guildId, infId) {
  try {
    const response = await fetch(`/api/member-stats/${guildId}/${infId}`);
    if (!response.ok) throw new Error('Erro ao carregar estatísticas');
    
    const stats = await response.json();
    showStatsModal(stats);
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao carregar estatísticas: ' + error.message);
  }
}

// Função para exibir modal com estatísticas
function showStatsModal(stats) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close">&times;</span>
      <h2>Estatísticas</h2>
      <pre>${JSON.stringify(stats, null, 2)}</pre>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.querySelector('.close').onclick = () => modal.remove();
  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };
}

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  // Qualquer inicialização necessária aqui
  console.log('Dashboard iniciado');
});
