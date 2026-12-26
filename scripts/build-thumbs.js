#!/usr/bin/env node
/**
 * Light WebP copies of every product's main photo (480 and 960 px wide):
 *   assets/images/<path>  →  assets/thumbs/<path>-<width>.webp
 * Originals stay untouched (JSON feed, social images, gallery). Only new or changed
 * photos are converted: source hashes are kept in assets/thumbs/sources.json.
 * Run: npm run build:thumbs (part of `npm run build`).
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const ProductRenderer = require('../assets/js/product-renderer.js');

const ROOT = path.join(__dirname, '..');
const MANIFEST = 'assets/thumbs/sources.json';

/** Local main photos of the catalog, unique, relative to the repo root. */
function sources(catalog) {
    return Array.from(new Set(catalog.map(p => (p.image || '').replace(/^\//, ''))
        .filter(img => ProductRenderer.thumb(img, 1)))).sort();
}

function outputs(src) {
    return ProductRenderer.THUMB_WIDTHS.map(width => ({ width, file: ProductRenderer.thumb(src, width).slice(1) }));
}

/** @returns {Promise<{made: number, removed: number}>} */
async function build(catalog, root = ROOT) {
    const sharp = require('sharp');
    const manifestFile = path.join(root, MANIFEST);
    const old = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};
    const next = {};
    let made = 0, removed = 0;
    for (const src of sources(catalog)) {
        const data = fs.readFileSync(path.join(root, src));
        next[src] = crypto.createHash('sha256').update(data).digest('hex').slice(0, 16);
        const outs = outputs(src);
        if (old[src] === next[src] && outs.every(o => fs.existsSync(path.join(root, o.file)))) continue;
        for (const o of outs) {
            const file = path.join(root, o.file);
            fs.mkdirSync(path.dirname(file), { recursive: true });
            await sharp(data).rotate().resize({ width: o.width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
        }
        made++;
    }
    for (const src of Object.keys(old)) {
        if (next[src]) continue;
        for (const o of outputs(src)) fs.rmSync(path.join(root, o.file), { force: true });
        removed++;
    }
    fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
    fs.writeFileSync(manifestFile, JSON.stringify(next, null, 1) + '\n');
    return { made, removed };
}

if (require.main === module) {
    const { loadCatalog } = require('./build-data.js');
    build(loadCatalog())
        .then(r => console.log(`✓ assets/thumbs — ${r.made} photos converted, ${r.removed} removed`))
        .catch(e => { console.error(e); process.exit(1); });
}

module.exports = { sources, outputs, build };
