/* Atualização PWA. */
(() => {
    "use strict";
    let registration;
    const banner = document.getElementById("update-banner");
    const button = document.getElementById("update-button");
    function show() { if (banner) banner.hidden = false; }
    if (button) button.addEventListener("click", () => registration?.waiting?.postMessage({ type: "SKIP_WAITING" }));
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.addEventListener("controllerchange", () => location.reload());
        navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" }).then((reg) => {
            registration = reg;
            if (reg.waiting && navigator.serviceWorker.controller) show();
            reg.addEventListener("updatefound", () => {
                const worker = reg.installing;
                worker?.addEventListener("statechange", () => {
                    if (worker.state === "installed" && navigator.serviceWorker.controller) show();
                });
            });
            reg.update();
        }).catch(console.error);
    }
})();
