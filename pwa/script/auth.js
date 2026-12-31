/* Inicia o login GitHub via backend; não solicita senha no PWA. */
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
            message.textContent = "Configure o endereço da API em script/config.js.";
            return;
        }
        button.disabled = true;
        message.textContent = "Redirecionando ao GitHub...";
        window.location.assign(`${base}/auth/github`);
    });
})();
