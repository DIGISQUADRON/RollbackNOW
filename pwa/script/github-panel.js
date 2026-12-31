/* RollbackNOW v1 - painel somente leitura. Mantem o login existente. */
(() => {
  'use strict';
  const base = (window.RollbackConfig?.apiBaseUrl || '').replace(/\/$/, '');
  const root = document.getElementById('rollback-github-panel');
  if (!root) return;
  const $ = (selector) => root.querySelector(selector);
  const setText = (selector, value) => { $(selector).textContent = value ?? 'Não informado'; };
  const request = async (path) => {
    const response = await fetch(`${base}${path}`, { credentials: 'include', headers: { Accept: 'application/json' } });
    if (response.status === 401) throw new Error('Sessão expirada. Entre novamente.');
    if (!response.ok) { const detail = await response.text(); throw new Error(`API (${response.status}): ${detail.slice(0, 180)}`); }
    return response.json();
  };
  const opt = (value, label) => { const o = document.createElement('option'); o.value = value; o.textContent = label; return o; };
  const reset = (select, placeholder) => { select.replaceChildren(opt('', placeholder)); select.disabled = true; };
  const repos = $('#rn-repos'), branches = $('#rn-branches'), commits = $('#rn-commits');
  const message = $('#rn-message');
  const show = (value) => { message.textContent = value; };
  const clearCommits = () => { commits.replaceChildren(); };
  const selectedRepo = () => repos.value;
  async function loadBranches() {
    reset(branches, 'Selecione uma branch'); clearCommits();
    if (!selectedRepo()) return;
    show('Carregando branches...');
    try {
      const [owner, repo] = selectedRepo().split('/');
      const data = await request(`/api/github/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches`);
      data.forEach(item => branches.append(opt(item.name, item.name)));
      branches.disabled = false; show(`${data.length} branch(es) encontrada(s).`);
    } catch (error) { show(error.message); }
  }
  async function loadCommits() {
    clearCommits(); if (!branches.value) return;
    show('Carregando commits...');
    try {
      const [owner, repo] = selectedRepo().split('/');
      const data = await request(`/api/github/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?sha=${encodeURIComponent(branches.value)}`);
      for (const item of data) {
        const li = document.createElement('li');
        const title = document.createElement('strong'); title.textContent = (item.message || 'Sem mensagem').split('\n')[0];
        const detail = document.createElement('small'); detail.textContent = ` ${item.sha.slice(0, 7)} · ${item.author || 'Autor desconhecido'} · ${item.date || ''}`;
        li.append(title, detail); commits.append(li);
      }
      show(`${data.length} commit(s) exibido(s). Consulta somente leitura.`);
    } catch (error) { show(error.message); }
  }
  async function init() {
    reset(repos, 'Selecione um repositório'); reset(branches, 'Selecione uma branch');
    show('Carregando repositórios autorizados...');
    try {
      const data = await request('/api/github/repos');
      data.forEach(item => repos.append(opt(item.fullName, item.fullName)));
      repos.disabled = false; show(`${data.length} repositório(s) disponível(is).`);
    } catch (error) { show(error.message); }
  }
  repos.addEventListener('change', loadBranches);
  branches.addEventListener('change', loadCommits);
  $('#rn-refresh').addEventListener('click', init);
  init();
})();
