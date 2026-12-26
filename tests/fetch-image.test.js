const test = require('node:test');
const assert = require('node:assert');
const sharp = require('sharp');
const { subjectSize, MIN_SUBJECT } = require('../scripts/fetch-image.js');
const { fillCount } = require('../scripts/build-home.js');

const photo = async (size) => {
    const product = await sharp({ create: { width: size, height: size, channels: 3, background: '#222' } }).png().toBuffer();
    return sharp({ create: { width: 1300, height: 1000, channels: 3, background: '#fff' } })
        .composite([{ input: product, left: 100, top: 100 }]).png().toBuffer();
};

test('a tiny product inside a big photo is detected', async () => {
    assert.ok(await subjectSize(await photo(250)) < MIN_SUBJECT);
});

test('a product that fills the photo is accepted', async () => {
    assert.ok(await subjectSize(await photo(800)) >= MIN_SUBJECT);
});

test('the static product count follows the catalog', () => {
    assert.equal(fillCount('<strong data-catalog-count>181</strong>', 185), '<strong data-catalog-count>185</strong>');
});
