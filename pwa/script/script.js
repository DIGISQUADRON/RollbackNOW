/* Comportamento comum das telas e atualização do PWA. */
(() => {
    "use strict";

    const banner = document.getElementById("update-banner");
    const updateButton = document.getElementById("update-button");
    let registration = null;
    let refreshing = false;

    // Exibe o botão apenas quando um novo worker está aguardando ativação.
    function showUpdate() {
        if (banner) banner.hidden = false;
    }

    // Observa a instalação de novas versões do service worker.
    function watchInstalling(worker) {
        if (!worker) return;
        worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
                showUpdate();
            }
        });
    }

    // Registra o worker e verifica atualizações quando a tela abre.
    async function setupPwa() {
        if (!("serviceWorker" in navigator)) return;
        try {
            registration = await navigator.serviceWorker.register("./service-worker.js", {
                updateViaCache: "none"
            });
            if (registration.waiting && navigator.serviceWorker.controller) showUpdate();
            if (registration.installing) watchInstalling(registration.installing);
            registration.addEventListener("updatefound", () => watchInstalling(registration.installing));
            navigator.serviceWorker.addEventListener("controllerchange", () => {
                if (refreshing) return;
                refreshing = true;
                window.location.reload();
            });
            await registration.update();
        } catch (error) {
            console.error("Falha ao registrar/verificar o PWA:", error);
        }
    }

    // A ativação só ocorre após o usuário clicar no botão de atualização.
    if (updateButton) {
        updateButton.addEventListener("click", () => {
            if (registration && registration.waiting) {
                updateButton.disabled = true;
                registration.waiting.postMessage({ type: "SKIP_WAITING" });
            }
        });
    }

    // Login não é simulado: o backend deverá validar credenciais com segurança.
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();
            document.getElementById("login-message").textContent =
                "Login ainda não disponível. Aguardando integração com o backend.";
        });
    }

    setupPwa();
})();
