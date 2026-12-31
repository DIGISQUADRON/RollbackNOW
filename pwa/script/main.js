/* Dados de sessão e logout: endpoints iniciais da Minimal API. */
(async () => {
    "use strict";
    const base = window.RollbackConfig?.apiBaseUrl?.replace(/\/$/, "");
    const status = document.getElementById("session-status");
    const details = document.getElementById("user-details");
    const logoutButton = document.getElementById("logout-button");

    if (!base || base.includes("SEU-BACKEND")) {
        status.textContent = "Configure o endereço da API em script/config.js.";
        return;
    }

    try {
        // Cookies de sessão são enviados, mas não ficam acessíveis ao JavaScript.
        const response = await fetch(`${base}/api/me`, { credentials: "include", cache: "no-store" });
        if (response.status === 401 || response.status === 403) {
            window.location.replace("./index.html");
            return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const user = await response.json();
        // textContent impede que o retorno da API seja interpretado como HTML.
        document.getElementById("user-login").textContent = user.login || "Não informado";
        document.getElementById("user-id").textContent = user.id == null ? "Não informado" : String(user.id);
        details.hidden = false;
        status.textContent = "Sessão autenticada";
        logoutButton.disabled = false;
    } catch (error) {
        console.error("Erro ao consultar a sessão:", error);
        status.textContent = "Não foi possível consultar sua sessão. Verifique a API e a conexão.";
        return;
    }

    // Logout só redireciona após o backend confirmar a saída.
    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;
        status.textContent = "Encerrando sessão...";
        try {
            const response = await fetch(`${base}/auth/logout`, {
                method: "POST",
                credentials: "include"
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            window.location.replace("./index.html");
        } catch (error) {
            console.error("Falha no logout:", error);
            status.textContent = "Não foi possível encerrar a sessão. Tente novamente.";
            logoutButton.disabled = false;
        }
    });
})();
