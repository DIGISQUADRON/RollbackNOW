# RollbackNOW API - base ASP.NET Core Minimal API

## Rotas implementadas
- `GET /health` - disponibilidade
- `GET /auth/github` - inicia autorização no GitHub
- `GET /auth/github/callback` - valida state, troca code e cria sessão
- `GET /api/me` - identidade autenticada (cookie)
- `POST /auth/logout` - encerra sessão, com checagem de Origin

**Não implementados:** listagem de repositórios, deploys e rollback. Login não equivale a autorização para operar infraestrutura.

## Configuração
1. Instale SDK .NET 10 e execute `dotnet restore`.
2. Em `appsettings.json`, configure `App:FrontendUrl` com a **origem** do GitHub Pages (`https://ruiapmoraes.github.io`, sem caminho) e `App:FrontendPage` com a URL completa do Pages (`https://ruiapmoraes.github.io/RollbackNOW`), além de `GitHub:CallbackUrl` com a URL HTTPS real do backend.
3. Copie exatamente essa CallbackUrl para o campo **Redirect URI** do GitHub App.
4. No GitHub App, copie o **Client ID** para `GitHub:ClientId` e gere um **Client Secret**.
5. **Não comite o Client Secret.** No diretório da API execute:

```bash
dotnet user-secrets init
dotnet user-secrets set "GitHub:ClientSecret" "COLE_O_SEGREDO_AQUI"
```

6. Execute `dotnet run` em HTTPS. Em produção, injete `GitHub__ClientSecret` via variável de ambiente ou cofre de segredos, configure HTTPS e persistência compartilhada das chaves de Data Protection se houver múltiplas instâncias.
7. No PWA, substitua o formulário de senha por botão que navegue para `https://SEU-BACKEND/auth/github`. Para consultar `/api/me` via AJAX use `fetch(url, { credentials: 'include' })`. A API já permite CORS para a origem configurada.

## Limites importantes
- Cookies cross-site (`SameSite=None; Secure`) podem ser bloqueados por políticas de terceiros dos navegadores. Para produção, prefira hospedar front-end e API sob o mesmo site/domínio ou revisar a estratégia de sessão.
- `main.html` é público no Pages. Toda autorização deve ser imposta no backend.
- A aplicação ainda não guarda token GitHub após o callback: consulta apenas `/user` e cria sessão local. Para acessar repositórios privados futuramente, planejar gerenciamento seguro de tokens/refresh, instalação do GitHub App, permissões e políticas por usuário.
- Endpoints de alteração de estado devem usar proteção anti-CSRF e autorização específica antes de serem implementados.
- Para produção, revisar tratamento de erros, rate limits, logs e política de cookies. Este é um ponto de partida para validação, não uma integração de produção concluída.
