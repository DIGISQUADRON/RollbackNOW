# Pacote PWA v1 - aditivo, sem sobrescrever seu main.html

Como não recebemos os arquivos atuais, este pacote NÃO substitui main.html, auth.js, main.js, theme.js, config.js ou service-worker.js. Preserve o login, a sessão, o logo, o tema e o logout que já funcionam.

1. Copie `script/github-panel.js` e `css/github-panel.css` para as respectivas pastas dentro de `pwa/`.
2. No `pwa/main.html`, dentro do conteúdo principal e após o cabeçalho existente, adicione:

```html
<section id="rollback-github-panel" class="rn-panel" aria-labelledby="rn-title">
  <h2 id="rn-title">Repositórios e histórico</h2>
  <p>Explore branches e commits dos repositórios autorizados. Nenhuma alteração é realizada no GitHub.</p>
  <div class="rn-panel-grid">
    <label>Repositório <select id="rn-repos" disabled><option>Carregando...</option></select></label>
    <label>Branch <select id="rn-branches" disabled><option>Selecione um repositório</option></select></label>
  </div>
  <button type="button" id="rn-refresh">Atualizar repositórios</button>
  <p id="rn-message" role="status" aria-live="polite"></p>
  <h3>Últimos commits</h3>
  <ol id="rn-commits"></ol>
</section>
```

3. No `<head>` adicione `<link rel="stylesheet" href="css/github-panel.css">`.
4. Antes de `</body>` e DEPOIS de `script/config.js`, adicione `<script src="script/github-panel.js" defer></script>`.
5. Incremente a versão do cache no service worker existente e inclua os dois arquivos novos na lista de cache, se houver precache. Não substitua seu service worker.
6. O backend precisa disponibilizar as quatro rotas do pacote API e cookies/CORS válidos. Em falhas de sessão, o painel mostra a mensagem e não tenta fazer login automaticamente.

Este pacote não altera `index.html`: login e tema existentes devem ser preservados. Teste no ambiente de homologação antes do push.
