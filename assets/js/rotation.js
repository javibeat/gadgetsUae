/**
 * Rotation — deterministic, date-seeded product rotation.
 *
 * The site has no backend, so "what's featured today" is computed on the
 * client from the current date (Dubai time). Every visitor sees the same
 * selection on a given day and it changes automatically at midnight UAE.
 *
 * Works in the browser (window.Rotation) and in Node (module.exports).
 */
(function (root, factory) {
    if (typeof module !== 'undefined' && module.exports) module.exports = factory();
    else root.Rotation = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const UAE_OFFSET_MS = 4 * 3600 * 1000;
    const DAY_MS = 86400 * 1000;

    /** Whole days since epoch, in UAE local time. */
    function dayIndex(date) {
        const d = date instanceof Date ? date : new Date();
        return Math.floor((d.getTime() + UAE_OFFSET_MS) / DAY_MS);
    }

    /** Whole weeks since epoch, weeks starting on Monday (epoch day 0 was a Thursday). */
    function weekIndex(date) { return Math.floor((dayIndex(date) - 4) / 7); }

    /** FNV-1a 32-bit string hash. */
    function hash(str) {
        let h = 0x811c9dc5;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 0x01000193) >>> 0;
        }
        return h >>> 0;
    }

    /** mulberry32 PRNG — small, fast, good enough for shuffling. */
    function rng(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function seedFor(parts) { return hash(parts.map(String).join('|')); }

    /** Fisher–Yates shuffle with a seeded PRNG. Returns a new array. */
    function shuffle(items, seed) {
        const arr = items.slice();
        const next = rng(seed);
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(next() * (i + 1));
            const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
        return arr;
    }

    /**
     * Weighted sampling without replacement (Efraimidis–Spirakis A-Res).
     * Items with higher weight are more likely to appear, but everything gets a turn.
     */
    function weightedSample(items, count, seed, weightFn) {
        const next = rng(seed);
        const w = weightFn || (p => Math.max(1, p.heat || 1));
        return items
            .map(p => ({ p, key: Math.pow(next(), 1 / Math.max(0.0001, w(p))) }))
            .sort((a, b) => b.key - a.key)
            .slice(0, count)
            .map(x => x.p);
    }

    /** Generic daily pick. `salt` separates independent slots on the same day. */
    function daily(items, count, salt, date) {
        return weightedSample(items, count, seedFor(['day', dayIndex(date), salt || '']));
    }

    /** Generic weekly pick. */
    function weekly(items, count, salt, date) {
        return weightedSample(items, count, seedFor(['week', weekIndex(date), salt || '']));
    }

    /** One hero product per day, drawn from the hottest third of the catalog. */
    function dealOfDay(items, date) {
        if (!items.length) return null;
        // The pick of the day is the cover of the site: prefer products with a real photo.
        const withPhoto = items.filter(p => p.hasImage);
        const base = withPhoto.length >= 6 ? withPhoto : items;
        const sorted = base.slice().sort((a, b) => (b.heat || 0) - (a.heat || 0));
        const pool = sorted.slice(0, Math.max(6, Math.ceil(sorted.length / 3)));
        return daily(pool, 1, 'deal', date)[0] || null;
    }

    /** Weekly trending set, biased to popularity, excluding the given ids. */
    function trending(items, count, date, excludeIds) {
        const ex = new Set(excludeIds || []);
        return weekly(items.filter(p => !ex.has(p.id)), count, 'trending', date);
    }

    /** Daily category spotlight. */
    function spotlight(items, categoryKey, count, date, excludeIds) {
        const ex = new Set(excludeIds || []);
        const pool = items.filter(p => p.category === categoryKey && !ex.has(p.id));
        return daily(pool, count, 'cat:' + categoryKey, date);
    }

    /** Newest additions (by `added` YYYY-MM), ties broken by heat. */
    function fresh(items, count) {
        return items.slice()
            .sort((a, b) => (b.added || '').localeCompare(a.added || '') || (b.heat || 0) - (a.heat || 0))
            .slice(0, count);
    }

    /** Related items: same category first, then tag overlap, then heat. */
    function related(items, product, count) {
        const tags = new Set(product.tags || []);
        return items
            .filter(p => p.id !== product.id)
            .map(p => {
                const overlap = (p.tags || []).filter(t => tags.has(t)).length;
                const sameCat = p.category === product.category ? 1 : 0;
                const sameSub = p.sub === product.sub ? 1 : 0;
                return { p, score: sameCat * 10 + sameSub * 5 + overlap * 2 + (p.heat || 0) / 100 };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, count)
            .map(x => x.p);
    }

    /** Daily ordering of a full list (used for category and "all products" pages). */
    function dailyOrder(items, date, salt) {
        return shuffle(items, seedFor(['order', dayIndex(date), salt || '']));
    }

    /** Human label for the current rotation day, e.g. "Tue 16 Sep". */
    function dayLabel(date) {
        const d = new Date((date || new Date()).getTime() + UAE_OFFSET_MS);
        return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
    }

    /**
     * Promo de temporada para la portada: la primera cuyo rango [from, to] (fechas UAE, AAAA-MM-DD)
     * contiene el día actual. null si ninguna está activa.
     */
    function activePromo(promos, date) {
        const today = new Date(dayIndex(date) * DAY_MS).toISOString().slice(0, 10);
        return (promos || []).find(p => p.from <= today && today <= p.to) || null;
    }

    // Promos de la tira de portada (fechas UAE). Fuera de temporada se usa DEFAULT_PROMO.
    const HOME_PROMOS = [
        { from: '2026-11-01', to: '2026-11-30', href: '/guides/black-friday-white-friday-uae-2026.html',
          small: 'White Friday 2026', title: 'What to buy before 27 Nov',
          text: 'Black Friday on Amazon.ae: our shortlist, from GTA VI to AirPods.', cta: 'Read the shortlist' },
        { from: '2026-12-01', to: '2026-12-25', href: '/guides/dubai-shopping-festival-2026-tech-guide.html',
          small: 'DSF 2026–27', title: 'Tech worth buying this DSF',
          text: '4 Dec – 17 Jan: gifts and upgrades to compare before you pay at the mall.', cta: 'Read the guide' },
        { from: '2026-12-26', to: '2027-01-06', href: '/guides/three-kings-day-gifts-uae.html',
          small: 'Reyes · 6 January', title: 'Gifts for Three Kings Day',
          text: 'What to order now so it is home before the Kings arrive.', cta: 'See the gifts' },
        { from: '2027-01-07', to: '2027-01-17', href: '/guides/dubai-shopping-festival-2026-tech-guide.html',
          small: 'DSF 2026–27', title: 'Last days of DSF',
          text: 'The festival ends on 17 January. Compare before you pay at the mall.', cta: 'Read the guide' },
        { from: '2027-01-18', to: '2027-01-31', href: '/guides/ramadan-eid-tech-guide-uae.html',
          small: 'Ramadan 2027', title: 'Get the home ready for Ramadan',
          text: 'Expected around 8 February. Useful tech to check before the month begins.', cta: 'Read the guide' },
        { from: '2027-02-01', to: '2027-02-07', href: '/guides/valentines-day-tech-gifts-uae.html',
          small: '14 February', title: 'Valentine’s gifts that get used',
          text: 'Small, useful and easy to order in time.', cta: 'See the gifts' },
        { from: '2027-02-08', to: '2027-02-28', href: '/guides/ramadan-eid-tech-guide-uae.html',
          small: 'Ramadan Kareem', title: 'Useful tech for the month',
          text: 'For the home, for long evenings and for Eid.', cta: 'Read the guide' },
        { from: '2027-03-01', to: '2027-03-10', href: '/guides/ramadan-eid-tech-guide-uae.html',
          small: 'Eid Al Fitr', title: 'Eid gifts they will use',
          text: 'Expected around 9–10 March. Ideas for children and adults.', cta: 'See the gifts' },
        { from: '2027-03-11', to: '2027-03-21', href: '/guides/mothers-day-tech-gifts-uae.html',
          small: '21 March', title: 'Mother’s Day in the UAE',
          text: 'It is in March here, not in May. Gifts that are easy to set up.', cta: 'See the gifts' },
        { from: '2027-03-22', to: '2027-04-25', href: '/guides/dubai-electronics-gaming-festival-guide.html',
          small: 'April in Dubai', title: 'Electronics and Games Festivals',
          text: 'What to try in person and what to compare online.', cta: 'Read the guide' },
        { from: '2027-04-26', to: '2027-05-23', href: '/guides/uae-shopping-calendar.html',
          small: 'Eid Al Adha', title: 'Eid and the long weekend',
          text: 'Expected around 16 May. See what is on and what to buy.', cta: 'See the calendar' },
        { from: '2027-05-24', to: '2027-06-30', href: '/guides/uae-shopping-calendar.html',
          small: 'Summer sales', title: 'Prime Day is coming',
          text: 'What to wait for this summer and what to buy now.', cta: 'See the calendar' },
        { from: '2027-07-01', to: '2027-08-01', href: '/guides/uae-shopping-calendar.html',
          small: '1 July – 29 August', title: 'Dubai Summer Surprises',
          text: 'The summer sales, week by week.', cta: 'See the calendar' },
        { from: '2027-08-02', to: '2027-08-30', href: '/guides/best-laptop-uae.html',
          small: 'Back to School', title: 'The right laptop for school',
          text: 'One clear pick per budget before classes start on 30 August.', cta: 'Read the guide' },
        { from: '2027-10-07', to: '2027-10-20', href: '/guides/best-robot-vacuum-uae.html',
          small: '7 – 24 October', title: 'Dubai Home Festival',
          text: 'Robot vacuums that handle marble, tiles and dust.', cta: 'Read the guide' },
        { from: '2027-10-21', to: '2027-10-31', href: '/guides/uae-shopping-calendar.html',
          small: 'Festival of Lights', title: 'Diwali in Dubai',
          text: '21 – 31 October. Gifts, lights and what comes next.', cta: 'See the calendar' },
        { from: '2027-11-01', to: '2027-11-30', href: '/guides/uae-shopping-calendar.html',
          small: 'November sales', title: '11.11 and White Friday',
          text: 'The biggest sales of the year. Make your list now.', cta: 'See the calendar' },
        { from: '2027-12-01', to: '2027-12-31', href: '/guides/uae-shopping-calendar.html',
          small: 'December', title: 'Gifts and festive season',
          text: 'National Day, Christmas and the Dubai Shopping Festival.', cta: 'See the calendar' }
    ];
    const DEFAULT_PROMO = { href: '/guides.html', small: 'Buying guides', title: 'Not sure which one to buy?',
        text: 'One clear pick per budget, written for UAE shoppers.', cta: 'See the guides' };

    function homePromo(date) { return activePromo(HOME_PROMOS, date) || DEFAULT_PROMO; }

    /** Everything the home page features on a given day. Shared by page.js and the static build. */
    function homePicks(items, date) {
        const deal = dealOfDay(items, date);
        // Strip: the three hottest recent products with photos, each from a different category.
        const strip = [];
        const seenCats = new Set(deal ? [deal.category] : []);
        const pool = fresh(items, 60).filter(p => p.hasImage && (!deal || p.id !== deal.id)).sort((a, b) => b.heat - a.heat);
        for (const p of pool) {
            if (strip.length === 3) break;
            if (seenCats.has(p.category)) continue;
            seenCats.add(p.category); strip.push(p);
        }
        const top = (deal ? [deal.id] : []).concat(strip.map(p => p.id));
        const trend = trending(items, 8, date, top);
        const used = new Set(top.concat(trend.map(p => p.id)));
        const spotlights = {};
        ['Gaming', 'Mobiles', 'Audio', 'Tech', 'Smart Home'].forEach(key => {
            spotlights[key] = spotlight(items, key, 4, date, Array.from(used));
            spotlights[key].forEach(p => used.add(p.id));
        });
        return { deal, strip, trending: trend, fresh: fresh(items, 4), spotlights };
    }

    /** Pick of the day, twelve daily products and weekly trending for deals.html. */
    function dealsPicks(items, date) {
        const deal = dealOfDay(items, date);
        const today = daily(items.filter(p => !deal || p.id !== deal.id), 12, 'today', date);
        return { deal, today, trending: trending(items, 8, date, today.map(p => p.id).concat(deal ? [deal.id] : [])) };
    }

    return { HOME_PROMOS, homePromo, homePicks, dealsPicks, activePromo, dayIndex, weekIndex, hash, rng, seedFor, shuffle, weightedSample, daily, weekly, dealOfDay, trending, spotlight, fresh, related, dailyOrder, dayLabel };
});
