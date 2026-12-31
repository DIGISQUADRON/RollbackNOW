/* Login: inicia OAuth no backend, sem manipular a senha do GitHub. */
(() => {
    "use strict";

    const form = document.getElementById("login-form");
    const message = document.getElementById("login-message");
    const button = document.getElementById("login-button");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const base = window.RollbackConfig?.apiBaseUrl?.replace(/\/$/, "");
        if (!base || base.includes("SEU-BACKEND")) {
            message.textContent = "Configure a URL do backend em script/config.js.";
            return;
        }

        // O backend redireciona para a página oficial de autorização do GitHub.
        button.disabled = true;
        message.textContent = "Abrindo autenticação do GitHub...";
        window.location.assign(`${base}/auth/github`);
    });
})();
