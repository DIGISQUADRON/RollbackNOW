/* Alterna tema claro/escuro e mantém a preferência entre as duas telas. */
(() => {
    "use strict";

    const storageKey = "rollbacknow-theme";
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    let storedTheme = null;

    try {
        storedTheme = localStorage.getItem(storageKey);
    } catch {
        // Se o armazenamento estiver indisponível, usamos a preferência do sistema.
    }

    const initialTheme = storedTheme === "dark" || storedTheme === "light"
        ? storedTheme
        : (systemPrefersDark ? "dark" : "light");

    // Aplicação antecipada evita uma mudança de cores visível ao abrir a página.
    document.documentElement.dataset.theme = initialTheme;

    document.addEventListener("DOMContentLoaded", () => {
        const toggle = document.getElementById("theme-toggle");
        if (!toggle) return;

        function updateButtonLabel() {
            const dark = document.documentElement.dataset.theme === "dark";
            toggle.setAttribute("aria-label", dark ? "Ativar tema claro" : "Ativar tema escuro");
            toggle.title = dark ? "Ativar tema claro" : "Ativar tema escuro";
        }

        updateButtonLabel();
        toggle.addEventListener("click", () => {
            const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
            document.documentElement.dataset.theme = nextTheme;
            updateButtonLabel();
            try {
                localStorage.setItem(storageKey, nextTheme);
            } catch {
                // A troca continua funcionando mesmo sem persistência local.
            }
        });
    });
})();
