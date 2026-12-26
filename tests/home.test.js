const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const R = require('../assets/js/rotation.js');
const ProductRenderer = require('../assets/js/product-renderer.js');
const { loadCatalog } = require('../scripts/build-data.js');
const { fillSlot, homeSlots } = require('../scripts/build-home.js');
const thumbs = require('../scripts/build-thumbs.js');

const catalog = loadCatalog();
const now = new Date('2026-12-26T10:00:00Z');

test('homePicks is stable within a day and never repeats the featured products', () => {
    const a = R.homePicks(catalog, now);
    assert.deepEqual(a, R.homePicks(catalog, new Date('2026-12-26T19:00:00Z')));
    const ids = [a.deal, ...a.strip, ...a.trending, ...Object.values(a.spotlights).flat()].map(p => p.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(a.strip.length, 3);
    assert.equal(a.trending.length, 8);
    const empty = R.homePicks([], now);
    assert.equal(empty.deal, null);
    assert.deepEqual(empty.strip, []);
});

test('dealsPicks follows the given date and leaves out the pick of the day', () => {
    const d = R.dealsPicks(catalog, now);
    assert.equal(d.today.length, 12);
    assert.ok(!d.today.concat(d.trending).some(p => p.id === d.deal.id));
    assert.notDeepEqual(d.today, R.dealsPicks(catalog, new Date('2026-12-27T10:00:00Z')).today);
});

test('homePromo is seasonal and falls back to the buying guides', () => {
    assert.match(R.homePromo(new Date('2026-11-20T10:00:00Z')).href, /white-friday/);
    assert.match(R.homePromo(now).href, /dubai-shopping-festival/);
    assert.equal(R.homePromo(new Date('2027-01-18T10:00:00Z')).href, '/guides.html');
});

test('fillSlot replaces only its slot, is idempotent and fails when missing', () => {
    const html = '<a><!--home:x-->old<!--/home:x--></a><b></b>';
    const once = fillSlot(html, 'x', '$& new');
    assert.equal(once, '<a><!--home:x-->$& new<!--/home:x--></a><b></b>');
    assert.equal(fillSlot(once, 'x', '$& new'), once);
    assert.throws(() => fillSlot(html, 'y', ''), /missing slot y/);
});

test('index.html has a slot for every home section', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
    for (const [id, content] of Object.entries(homeSlots(catalog, now))) {
        assert.ok(content.length > 100, id + ' is empty');
        assert.doesNotThrow(() => fillSlot(html, id, content));
    }
});

test('thumb paths cover local photos only, and photos keep the original as fallback', () => {
    assert.equal(ProductRenderer.thumb('/assets/images/a/1.jpg', 480), '/assets/thumbs/a/1.jpg-480.webp');
    assert.equal(ProductRenderer.thumb('assets/images/a/1.jpg', 480), '/assets/thumbs/a/1.jpg-480.webp');
    assert.equal(ProductRenderer.thumb('https://x.com/a.jpg', 480), null);
    assert.equal(ProductRenderer.thumb(null, 480), null);
    const p = catalog.find(x => x.hasImage);
    const card = new ProductRenderer(catalog).createCard(p);
    assert.ok(card.includes('-480.webp 480w') && card.includes('data-full="'));
});

test('build-thumbs converts once, redoes changed photos and removes orphans', async () => {
    const sharp = require('sharp');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'thumbs-'));
    try {
        const src = path.join(root, 'assets/images/a/1.png');
        const paint = color => sharp({ create: { width: 1200, height: 600, channels: 3, background: color } }).png().toBuffer();
        fs.mkdirSync(path.dirname(src), { recursive: true });
        fs.writeFileSync(src, await paint('red'));
        const items = [{ image: '/assets/images/a/1.png' }, { image: 'https://x.com/b.jpg' }, {}];
        assert.deepEqual(await thumbs.build(items, root), { made: 1, removed: 0 });
        const out = path.join(root, 'assets/thumbs/a/1.png-480.webp');
        assert.equal((await sharp(fs.readFileSync(out)).metadata()).width, 480);
        assert.deepEqual(await thumbs.build(items, root), { made: 0, removed: 0 });
        fs.writeFileSync(src, await paint('blue'));
        assert.deepEqual(await thumbs.build(items, root), { made: 1, removed: 0 });
        assert.deepEqual(await thumbs.build([], root), { made: 0, removed: 1 });
        assert.ok(!fs.existsSync(out));
    } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
