const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { latestPost } = require('../scripts/build-home.js');

const ROOT = path.join(__dirname, '..');
const slugs = fs.readdirSync(path.join(ROOT, 'posts')).filter(f => f.endsWith('.html'));
const post = (slug, date) => ({ slug, html: `<h1>${slug} &amp; co</h1><p class="post-excerpt">Hi</p>{"datePublished": "${date}"}` });

test('the home page shows the newest article', () => {
    const p = latestPost([post('old', '2026-01-01'), post('new', '2026-12-26')]);
    assert.equal(p.href, '/posts/new.html');
    assert.equal(p.title, 'new & co');
});

test('no articles, or articles without a date, give no card', () => {
    assert.equal(latestPost([]), null);
    assert.equal(latestPost([{ slug: 'x', html: '<h1>x</h1>' }]), null);
});

test('every article is listed in the blog and has valid structured data', () => {
    const blog = fs.readFileSync(path.join(ROOT, 'blog.html'), 'utf8');
    for (const f of slugs) {
        assert.ok(blog.includes(`/posts/${f}`), f + ' missing in blog.html');
        const html = fs.readFileSync(path.join(ROOT, 'posts', f), 'utf8');
        for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
    }
});
