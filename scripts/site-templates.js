/**
 * Shared HTML fragments for generated pages (categories, guides).
 * Pure functions, no I/O — unit tested in tests/templates.test.js.
 */
const V = '8.2';
const SITE = 'https://gadgetsdxb.com';

function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function head({ title, description, path, image, extraHead, robots }) {
    const url = SITE + path;
    return `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="robots" content="${robots || 'index, follow, max-image-preview:large, max-snippet:-1'}">
    <link rel="canonical" href="${url}">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${SITE}${image || '/assets/images/banners/products.jpg?v=7'}">
    <meta property="og:site_name" content="GadgetsUAE">
    <meta property="og:locale" content="en_AE">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/assets/css/style.css?v=${V}">
${extraHead || ''}</head>
`;
}

function searchOverlay() {
    return `
    <!-- Search Overlay -->
    <div class="search-overlay" id="searchOverlay">
        <div class="container">
            <div class="search-header">
                <div class="search-input-wrap">
                    <input type="text" id="searchOverlayInput" placeholder="Search 170+ products…" aria-label="Search">
                </div>
                <button class="search-close" id="closeSearch" aria-label="Close search">&times;</button>
            </div>
            <div id="searchSuggestions" class="search-suggestions"></div>
            <div class="search-results">
                <div class="products-grid" id="searchResultsContent"></div>
            </div>
        </div>
    </div>
`;
}

function scripts() {
    return `
    <script src="/assets/js/products.js?v=${V}"></script>
    <script src="/assets/data/catalog-items.js?v=${V}"></script>
    <script src="/assets/data/catalog-images.js?v=${V}"></script>
    <script src="/assets/js/catalog.js?v=${V}"></script>
    <script src="/assets/js/rotation.js?v=${V}"></script>
    <script src="/assets/js/product-renderer.js?v=${V}"></script>
    <script src="/assets/js/script.js?v=${V}"></script>
    <script src="/assets/js/page.js?v=${V}"></script>
    <script src="/assets/js/jsonld-injector.js?v=${V}"></script>
    <script src="/assets/js/stats.js?v=${V}"></script>
`;
}

function faq(items, heading) {
    if (!items || !items.length) return '';
    return `
        <section class="section faq-section">
            <div class="container">
                <div class="section-header" style="display:block;text-align:center;margin-bottom:var(--s-xl)">
                    <h2>${esc(heading || 'Frequently asked questions')}</h2>
                </div>
                <div class="faq-list">
${items.map(f => `                    <details class="faq-item">
                        <summary>${esc(f.q)}</summary>
                        <div class="faq-answer">${esc(f.a)}</div>
                    </details>`).join('\n')}
                </div>
            </div>
        </section>`;
}

function faqJsonLd(items) {
    if (!items || !items.length) return '';
    const data = {
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    };
    return `    <script type="application/ld+json">${JSON.stringify(data)}</script>\n`;
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** 'November 2026' → '2026-11-01' (for schema.org dates). Returns null if it cannot be parsed. */
function isoMonth(label) {
    const m = String(label || '').trim().toLowerCase().match(/^([a-z]+)\s+(\d{4})$/);
    const i = m ? MONTHS.indexOf(m[1]) : -1;
    return i < 0 ? null : `${m[2]}-${String(i + 1).padStart(2, '0')}-01`;
}

function breadcrumb(trail) {
    return `<nav class="breadcrumb" aria-label="Breadcrumb">${trail.map((t, i) =>
        i === trail.length - 1 ? `<strong>${esc(t.label)}</strong>` : `<a href="${t.href}">${esc(t.label)}</a> <span class="separator">/</span>`
    ).join(' ')}</nav>`;
}

function page({ title, description, path, image, extraHead, bodyAttrs, main, robots }) {
    return head({ title, description, path, image, extraHead, robots }) +
`<body${bodyAttrs ? ' ' + bodyAttrs : ''}>
    <div id="menu-include"></div>

    <main>
${main}
    </main>
${searchOverlay()}
    <div id="footer-include"></div>
${scripts()}</body>

</html>
`;
}

function guideCard(g) {
    return `                    <a class="guide-card" href="${g.href || `/guides/${g.slug}.html`}">
                        <span class="eyebrow">${esc(g.eyebrow || (g.category ? 'Buying guide' : 'Seasonal guide'))}</span>
                        <h3>${esc(g.title)}</h3>
                        <p>${esc(g.quick)}</p>
                        <span class="link">Read the ${g.href ? 'article' : 'guide'} &#8594;</span>
                    </a>`;
}

const isoDay = date => new Date(date.getTime() + 4 * 3600 * 1000).toISOString().slice(0, 10); // UAE day

/** Guides whose season is over (`ends`, YYYY-MM-DD, UAE) go to the end of the list. */
function seasonalLast(guides, date = new Date()) {
    const over = g => Boolean(g.ends && g.ends < isoDay(date));
    return guides.filter(g => !over(g)).concat(guides.filter(over));
}

/** The three guides for the home page: the next two seasonal ones, then evergreen guides. */
function homeGuides(guides, date = new Date()) {
    const today = isoDay(date);
    const next = guides.filter(g => g.ends && g.ends >= today).sort((a, b) => a.ends.localeCompare(b.ends)).slice(0, 2);
    return next.concat(guides.filter(g => !g.ends)).slice(0, 3);
}

/** Table of dates for the shopping calendar guide. */
function calendarTable(rows) {
    if (!rows || !rows.length) return '';
    const body = rows.slice().sort((a, b) => a.from.localeCompare(b.from))
        .map(r => `<tr><td>${esc(r.when)}</td><th scope="row">${esc(r.name)}</th><td>${esc(r.buy)}</td></tr>`).join('\n');
    return `
        <section class="section tight">
            <div class="container">
                <div class="section-header"><h2>The year, date by date</h2></div>
                <table class="date-table">
                    <thead><tr><th scope="col">When</th><th scope="col">What</th><th scope="col">Good for</th></tr></thead>
                    <tbody>
${body}
                    </tbody>
                </table>
            </div>
        </section>`;
}

module.exports = { guideCard, seasonalLast, homeGuides, calendarTable, V, SITE, esc, isoMonth, head, searchOverlay, scripts, faq, faqJsonLd, breadcrumb, page };
