/**
 * Powers category filtering on `our-work.html` and the interactive
 * arrow-based photo gallery on static `reports/*.html` pages.
 */
(function () {
    const reports = Array.isArray(window.UDAAN_REPORTS) ? window.UDAAN_REPORTS : [];

    const escapeHtml = (value) =>
        String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    const arrowSvg = (className = "arrow") => `
        <svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/>
            <path d="m13 5 7 7-7 7"/>
        </svg>
    `;

    const buildReportUrl = (report) =>
        report.url || `reports/${encodeURIComponent(report.id)}.html`;

    const renderReportCard = (report) => {
        const href = buildReportUrl(report);
        const typeClass = report.type === "workshop" ? "is-workshop" : "is-drive";
        const photoCount = report.photos ? report.photos.length : 0;
        const photoHtml = !report.photosComingSoon && photoCount > 0
            ? `<span class="report-photo-count">${photoCount} ${photoCount === 1 ? "photo" : "photos"}</span>`
            : "";
        return `
            <article class="report-card" data-type="${escapeHtml(report.type)}">
                <a href="${href}" class="report-card-thumb" aria-label="Read ${escapeHtml(report.title)}">
                    <img src="${escapeHtml(report.thumbnail)}" alt="${escapeHtml(report.thumbnailAlt || report.title)}" loading="lazy" decoding="async">
                </a>
                <div class="report-card-body">
                    <div class="report-card-meta">
                        <span class="report-tag ${typeClass}">${escapeHtml(report.categoryLabel)}</span>
                        <time datetime="${escapeHtml(report.date)}">${escapeHtml(report.date)}</time>
                        <span class="meta-dot" aria-hidden="true">•</span>
                        <span>${escapeHtml(report.location)}</span>
                    </div>
                    <h2 class="report-card-title">
                        <a href="${href}">${escapeHtml(report.title)}</a>
                    </h2>
                    <p class="report-card-desc">${escapeHtml(report.shortDescription)}</p>
                    <div class="report-card-footer">
                        <a href="${href}" class="report-read-link">
                            <span>Read Report</span>
                            ${arrowSvg()}
                        </a>
                        ${photoHtml}
                    </div>
                </div>
            </article>
        `;
    };

    // 1. Our Work Listing Page (`our-work.html`)
    const reportsGrid = document.getElementById("reports-grid");
    if (reportsGrid && reports.length) {
        const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
        const countEl = document.getElementById("reports-count");
        let currentFilter = "all";

        const updateGrid = () => {
            const filtered = currentFilter === "all"
                ? reports
                : reports.filter((item) => item.type === currentFilter);

            if (countEl) {
                const label = filtered.length === 1 ? "report" : "reports";
                countEl.textContent = `Showing ${filtered.length} ${label}`;
            }

            if (!filtered.length) {
                reportsGrid.innerHTML = `<p class="reports-empty">No reports published in this category yet. Check back soon!</p>`;
                return;
            }

            reportsGrid.innerHTML = filtered.map(renderReportCard).join("");
        };

        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                currentFilter = btn.getAttribute("data-filter") || "all";
                filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
                updateGrid();
            });
        });

        updateGrid();
    }

    // 2. Interactive Photo Browser on Static Report Pages (`reports/*.html`)
    const gallery = document.querySelector(".article-gallery");
    if (gallery) {
        const mainImg = document.getElementById("article-main-photo");
        const counterEl = document.getElementById("gallery-counter");
        const captionEl = document.getElementById("gallery-caption");
        const prevBtn = document.getElementById("gallery-prev");
        const nextBtn = document.getElementById("gallery-next");
        const thumbButtons = Array.from(gallery.querySelectorAll(".gallery-thumb"));
        const stage = gallery.querySelector(".article-photo-stage");

        if (mainImg && thumbButtons.length > 1) {
            let activeIndex = 0;

            const showPhoto = (nextIndex) => {
                activeIndex = (nextIndex + thumbButtons.length) % thumbButtons.length;
                const activeBtn = thumbButtons[activeIndex];
                const src = activeBtn.getAttribute("data-src");
                const alt = activeBtn.getAttribute("data-alt") || mainImg.alt;
                const caption = activeBtn.getAttribute("data-caption") || "";

                if (src) mainImg.src = src;
                mainImg.alt = alt;
                if (counterEl) {
                    counterEl.textContent = `${activeIndex + 1} / ${thumbButtons.length}`;
                }
                if (captionEl) {
                    captionEl.textContent = caption;
                }
                thumbButtons.forEach((btn, idx) => {
                    btn.classList.toggle("is-active", idx === activeIndex);
                });
            };

            if (prevBtn) prevBtn.addEventListener("click", () => showPhoto(activeIndex - 1));
            if (nextBtn) nextBtn.addEventListener("click", () => showPhoto(activeIndex + 1));

            thumbButtons.forEach((btn, idx) => {
                btn.addEventListener("click", () => showPhoto(idx));
            });

            document.addEventListener("keydown", (event) => {
                if (event.key === "ArrowLeft") showPhoto(activeIndex - 1);
                if (event.key === "ArrowRight") showPhoto(activeIndex + 1);
            });

            if (stage) {
                let touchStartX = 0;
                stage.addEventListener("touchstart", (e) => {
                    touchStartX = e.changedTouches[0].clientX;
                }, { passive: true });
                stage.addEventListener("touchend", (e) => {
                    const deltaX = e.changedTouches[0].clientX - touchStartX;
                    if (Math.abs(deltaX) > 40) {
                        showPhoto(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
                    }
                }, { passive: true });
            }
        }
    }
})();
