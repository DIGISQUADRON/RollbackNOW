/* Painel: lê os dados da sessão autenticada pela Minimal API. */
(async () => {
    "use strict";

    const status = document.getElementById("user-status");
    const name = document.getElementById("user-name");
    const base = window.RollbackConfig?.apiBaseUrl?.replace(/\/$/, "");
    if (!base || base.includes("SEU-BACKEND")) {
        status.textContent = "Configure a URL do backend em script/config.js.";
        return;
    }

    try {
        // Inclui o cookie de sessão; o servidor deve permitir CORS com credenciais.
        const response = await fetch(`${base}/api/me`, {
            method: "GET",
            credentials: "include",
            cache: "no-store"
        });

        if (response.status === 401 || response.status === 403) {
            status.textContent = "Sessão não autorizada. Retornando ao login...";
            window.location.replace("./index.html");
            return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const user = await response.json();
        // textContent evita interpretar o login recebido como HTML.
        name.textContent = `Conectado como ${user.login || "usuário GitHub"}`;
        name.hidden = false;
        status.textContent = "Sessão autenticada.";
    } catch (error) {
        console.error("Falha ao consultar sessão:", error);
        status.textContent = "Não foi possível consultar o backend. Confira a conexão e a configuração.";
    }
})();
