#!/usr/bin/env node
/**
 * Writes today's selection (pick of the day, strip, cards, category tiles) into index.html,
 * between <!--home:ID--> … <!--/home:ID--> markers, so the page arrives complete and does not
 * jump while loading. page.js only re-renders what changed since the nightly build. Idempotent.
 * Run: npm run build:home (part of `npm run build`).
 */
const fs = require('fs');
const path = require('path');
const Catalog = require('../assets/js/catalog.js');
const Rotation = require('../assets/js/rotation.js');
globalThis.Catalog = Catalog;
const ProductRenderer = require('../assets/js/product-renderer.js');

const T = require('./site-templates');
const { GUIDES } = require('./site-content');

const FILE = path.join(__dirname, '..', 'index.html');

/** Replace the content between a slot's markers. Throws if the slot is missing. */
function fillSlot(html, id, content) {
    const open = `<!--home:${id}-->`, close = `<!--/home:${id}-->`;
    const start = html.indexOf(open), end = html.indexOf(close);
    if (start < 0 || end < start) throw new Error(`index.html: missing slot ${id}`);
    return html.slice(0, start + open.length) + content + html.slice(end);
}

/** Newest blog article (by datePublished) as a home card, or null when there is none. */
function latestPost(posts) {
    const meta = (html, re) => (html.match(re) || [])[1] || '';
    const list = posts.map(({ slug, html }) => ({
        href: `/posts/${slug}.html`,
        eyebrow: 'New on the blog',
        title: decode(meta(html, /<h1>([^<]+)<\/h1>/)),
        quick: decode(meta(html, /class="post-excerpt">([^<]+)</)),
        date: meta(html, /"datePublished":\s*"([0-9-]+)/)
    })).filter(p => p.title && p.date);
    return list.sort((a, b) => b.date.localeCompare(a.date) || a.href.localeCompare(b.href))[0] || null;
}

const decode = s => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');

function readPosts() {
    const dir = path.join(__dirname, '..', 'posts');
    return fs.readdirSync(dir).filter(f => f.endsWith('.html'))
        .map(f => ({ slug: f.replace(/\.html$/, ''), html: fs.readFileSync(path.join(dir, f), 'utf8') }));
}

/** Keep the product count of the static page in step with the catalog. */
function fillCount(html, count) {
    return html.replace(/(<strong data-catalog-count>)\d+/, (_, tag) => tag + count);
}

/** @returns {Object<string,string>} container id → markup for the given day */
function homeSlots(catalog, now, post = null) {
    const r = new ProductRenderer(catalog);
    const picks = Rotation.homePicks(catalog, now);
    const cards = list => list.map((p, i) => r.createCard(p, { index: i })).join('');
    const slots = {
        'deal-of-day': picks.deal ? r.createHero(picks.deal, { dayLabel: Rotation.dayLabel(now) }) : '',
        'cover-strip': r.createStrip(picks.strip, Rotation.homePromo(now)),
        'container-trending': cards(picks.trending),
        'category-tiles': r.createCategoryTiles(catalog),
        'container-fresh': cards(picks.fresh),
        'home-guides': '\n' + T.homeGuides(GUIDES, now).slice(0, post ? 2 : 3).concat(post || []).map(T.guideCard).join('\n') + '\n'
    };
    for (const [key, list] of Object.entries(picks.spotlights)) slots['container-' + Catalog.category(key).slug] = cards(list);
    return slots;
}

if (require.main === module) {
    const { loadCatalog } = require('./build-data.js');
    const catalog = loadCatalog();
    const slots = homeSlots(catalog, new Date(), latestPost(readPosts()));
    const html = Object.entries(slots).reduce((h, [id, content]) => fillSlot(h, id, content), fs.readFileSync(FILE, 'utf8'));
    fs.writeFileSync(FILE, fillCount(html, catalog.length));
    console.log(`✓ index.html — ${Object.keys(slots).length} sections pre-rendered`);
}

module.exports = { fillSlot, fillCount, latestPost, homeSlots };
