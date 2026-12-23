/**
 * Simple preview password lock for `our-work.html` and `reports/*.html`.
 * Saves login state in `localStorage` so the password is only asked once
 * per browser across refreshes and report navigation.
 */
(function () {
    const ACCESS_PASSWORD = "teamudaanisdagoat"; // Change this password anytime
    const STORAGE_KEY = "udaan_reports_access";

    const hashCode = (str) => {
        let h = 2166136261;
        for (let i = 0; i < str.length; i += 1) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return (h >>> 0).toString(36);
    };

    const expectedToken = hashCode(ACCESS_PASSWORD);

    const isUnlocked = () => {
        try {
            return window.localStorage.getItem(STORAGE_KEY) === expectedToken;
        } catch (_err) {
            return false;
        }
    };

    if (isUnlocked()) {
        return;
    }

    document.documentElement.classList.add("reports-locked");

    const mountLockScreen = () => {
        if (!document.body || document.getElementById("reports-lock-screen")) return;

        const isNested = /\/reports\//i.test(window.location.pathname);
        const rootPrefix = isNested ? "../" : "";
        const homeHref = `${rootPrefix}index.html`;
        const logoSrc = `${rootPrefix}assets/logo/logo.webp`;

        const overlay = document.createElement("div");
        overlay.id = "reports-lock-screen";
        overlay.className = "reports-lock-screen";
        overlay.innerHTML = `
            <div class="reports-lock-card" role="dialog" aria-modal="true" aria-labelledby="lock-title">
                <a href="${homeHref}" class="reports-lock-logo" title="Return to Udaan Home">
                    <img src="${logoSrc}" alt="Udaan Logo">
                </a>
                <span class="accent-txt reports-lock-eyebrow">UNDER DEVELOPMENT</span>
                <h1 id="lock-title" class="reports-lock-title">Our Work &amp; Field Reports</h1>
                <p class="reports-lock-desc">This section is currently under development. If you are an admin or editor, sign in with the password below.</p>
                <form id="reports-lock-form" class="reports-lock-form" novalidate>
                    <input
                        type="password"
                        id="reports-lock-input"
                        class="reports-lock-input"
                        placeholder="Enter password"
                        autocomplete="current-password"
                        aria-label="Password"
                        required>
                    <button type="submit" class="btn reports-lock-btn">
                        <span>Continue</span>
                        <svg class="arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M5 12h14"/>
                            <path d="m13 5 7 7-7 7"/>
                        </svg>
                    </button>
                    <p id="reports-lock-error" class="reports-lock-error" role="alert" hidden>Incorrect password. Please try again.</p>
                </form>
                <a href="${homeHref}" class="reports-lock-back">← Back to Home</a>
            </div>
        `;

        document.body.prepend(overlay);

        const form = document.getElementById("reports-lock-form");
        const input = document.getElementById("reports-lock-input");
        const errorEl = document.getElementById("reports-lock-error");

        if (input) input.focus();

        if (form) {
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                const value = input ? input.value.trim() : "";
                if (hashCode(value) === expectedToken) {
                    try {
                        window.localStorage.setItem(STORAGE_KEY, expectedToken);
                    } catch (_err) {
                        // Ignore storage errors if localStorage is blocked
                    }
                    document.documentElement.classList.remove("reports-locked");
                    overlay.remove();
                    return;
                }

                if (errorEl) errorEl.hidden = false;
                if (input) {
                    input.classList.add("is-invalid");
                    input.focus();
                    input.select();
                }
            });
        }

        if (input) {
            input.addEventListener("input", () => {
                input.classList.remove("is-invalid");
                if (errorEl) errorEl.hidden = true;
            });
        }
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", mountLockScreen);
    } else {
        mountLockScreen();
    }
})();
