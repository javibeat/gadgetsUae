/**
 * Seasonal guides (festivals, gifts, sales) for the UAE. Merged into GUIDES by site-content.js.
 * - `ends` (YYYY-MM-DD): last useful day; afterwards the guide drops to the end of the lists.
 * - `calendar`: optional rows { from, when, name, buy } rendered as a table (from = sort key).
 * - Slugs carry no year: update the same page every edition so it keeps its search ranking.
 * Moon-based dates are estimates: re-check them, and the retail calendar, before each season.
 */
const SHOPPING_CALENDAR = [
    { from: '2026-12-04', when: '4 Dec 2026 – 17 Jan 2027', name: 'Dubai Shopping Festival', buy: 'Gifts, consoles and phones. Store sales continue until 31 January.' },
    { from: '2027-01-06', when: '6 January', name: 'Three Kings Day (Reyes)', buy: 'Presents for children and families; Orthodox Christmas follows on 7 January.' },
    { from: '2027-01-29', when: '29 January – 7 February', name: 'Chinese New Year in Dubai', buy: 'Phones, cameras and family gifts. The new year itself is on 6 February.' },
    { from: '2027-02-08', when: 'Around 8 February', name: 'Ramadan begins', buy: 'Home and kitchen tech, tablets, audio. Online Ramadan sales usually start weeks earlier.' },
    { from: '2027-02-14', when: '14 February', name: "Valentine's Day", buy: 'Earbuds, watches and e-readers.' },
    { from: '2027-03-01', when: 'March, before Eid (dates to be announced)', name: 'Great Online Sale', buy: 'Anything on your wish list: this one is online.' },
    { from: '2027-03-09', when: 'Around 9–10 March', name: 'Eid Al Fitr', buy: 'Gifts for children, phones and consoles.' },
    { from: '2027-03-21', when: '21 March', name: "Mother's Day in the UAE", buy: 'E-readers, watches, coffee machines and headphones.' },
    { from: '2027-04-01', when: 'April, 10 days (dates to be announced)', name: 'Dubai Electronics Festival (new)', buy: 'Laptops, phones, TVs and home electronics.' },
    { from: '2027-04-09', when: '9 – 25 April', name: 'Dubai Esports and Games Festival', buy: 'Consoles, controllers, headsets and monitors.' },
    { from: '2027-05-13', when: '13 – 23 May', name: 'Eid Al Adha in Dubai', buy: 'Travel tech and family gifts. Eid is expected around 16 May.' },
    { from: '2027-06-20', when: 'Summer (dates to be announced)', name: 'Amazon Prime Day', buy: 'Amazon devices, smart home and audio. In 2026 it was at the end of June.' },
    { from: '2027-07-01', when: '1 July – 29 August', name: 'Dubai Summer Surprises', buy: 'Travel gear, tablets and indoor entertainment.' },
    { from: '2027-08-02', when: '2 – 29 August', name: 'Back to School', buy: 'Laptops, tablets, headphones and storage. Many schools return on 30 August.' },
    { from: '2027-10-07', when: '7 – 24 October', name: 'Dubai Home Festival', buy: 'Robot vacuums, air purifiers and smart lighting.' },
    { from: '2027-10-21', when: '21 – 31 October', name: 'Diwali, Festival of Lights', buy: 'Smart lights, phones and speakers. Diwali is on 29 October.' },
    { from: '2027-10-30', when: '30 October – 28 November', name: 'Dubai Fitness Challenge', buy: 'Fitness trackers, sports watches and open or sport earbuds.' },
    { from: '2027-11-11', when: '11 November', name: '11.11', buy: 'A warm-up for White Friday: good for accessories.' },
    { from: '2027-11-26', when: 'Around 26 November', name: 'White Friday and Black Friday', buy: 'The big one for phones, laptops, consoles and robot vacuums.' },
    { from: '2027-11-29', when: '29 November – 3 December', name: 'Eid Al Etihad (National Day)', buy: 'Large appliances and home tech over the long weekend.' },
    { from: '2027-12-25', when: 'December', name: 'Christmas and the next Dubai Shopping Festival', buy: 'Gifts. The festival usually opens in early December.' }
];

const SEASONAL_GUIDES = [
    {
        slug: 'three-kings-day-gifts-uae', ends: '2027-01-07', category: null, updated: 'December 2026',
        title: 'Three Kings Day in the UAE: Tech Gifts for Reyes and Orthodox Christmas',
        seoTitle: 'Three Kings Day Gifts in the UAE: Tech Ideas for Reyes',
        description: 'Celebrating Reyes or Orthodox Christmas in the UAE? Tech gifts for children, teenagers and parents on Amazon.ae, and how to have them home before 6 January.',
        intro: 'Dubai celebrates everything, and for Spanish and Latin American families the big night for presents is 5 January, when the Three Kings visit. Orthodox Christmas follows on 7 January. It is not a public holiday here, so shops and deliveries work as normal, and it falls inside the Dubai Shopping Festival. These are gifts that arrive in one box and work on the day.',
        quick: 'For children: Switch 2 with Zelda, or an iPad. For teenagers: AirPods 5 or a DualSense. For parents: Kindle Paperwhite or HomePod mini 2. Small gift: JBL Go 5. Order by 3 January and check the delivery date on the listing.',
        picks: [
            { id: 'switch2', why: 'The present most children have on their letter to the Kings. It works on the TV and in the back of the car, and the whole family can play.' },
            { id: 'zelda-ocarina-of-time-switch-2', why: 'If the console is already at home, bring the game. It is one parents who played the original will want to try too.' },
            { id: 'ipad-a16', why: 'For drawing, homework and films on the plane. The basic iPad is enough for most children, so there is no need to pay for a Pro.' },
            { id: 'dualsense-controller', why: 'A second controller means nobody waits for a turn. An easy present for any home with a PS5.' },
            { id: 'airpods-5', why: 'For the teenager with an iPhone. Small, useful every day and simple to wrap.' },
            { id: 'bambu-lab-a1-mini', why: 'For the child who likes building things. It prints toys and school projects at home; add a spool of filament so it works the same day.' },
            { id: 'kindle-paperwhite-2026', why: 'For parents and grandparents: light, easy on the eyes and good for months of reading.' },
            { id: 'apple-homepod-mini-2', why: 'Music in the kitchen and a timer you can ask for out loud. A nice present for the home.' },
            { id: 'jbl-go-5', why: 'The small-budget option that still feels like a real present. Ready for the beach the next morning.' },
            { id: 'airtag-2-4-pack', why: 'One pack, four small presents. Useful for school bags, keys and the suitcase home.' }
        ],
        faq: [
            { q: 'When is Three Kings Day?', a: 'Three Kings Day is on 6 January. In Spain and much of Latin America children open their presents that morning, after the Kings visit on the night of 5 January.' },
            { q: 'Is 6 January a holiday in the UAE?', a: 'No. It is a normal working day in the UAE, so shops are open and couriers deliver as usual.' },
            { q: 'Will my order arrive before 6 January?', a: 'Many products on Amazon.ae arrive the same day or the next day with Prime, but it depends on the item and your area. Look at the delivery date on the listing before paying, and leave two or three days of margin.' },
            { q: 'When is Orthodox Christmas?', a: 'Many Orthodox Christians celebrate Christmas on 7 January, one day after Three Kings Day, so the same gift ideas and delivery dates work for both.' }
        ]
    },
    {
        slug: 'ramadan-eid-tech-guide-uae', ends: '2027-03-14', category: null, updated: 'December 2026',
        title: 'Ramadan and Eid in the UAE: Useful Tech for the Home and Eid Gifts',
        seoTitle: 'Ramadan & Eid 2027 UAE: Useful Tech and Eid Gift Ideas',
        description: 'Ramadan 2027 is expected around 8 February and Eid Al Fitr around 9–10 March. Useful tech for the home, iftar gatherings and Eid gifts, from Amazon.ae.',
        intro: 'Ramadan 2027 is expected to begin around 8 February and Eid Al Fitr around 9 or 10 March, depending on the moon sighting. Days are shorter, evenings are longer and homes are full of guests. This guide covers two things: tech that makes the month easier at home, and gifts for Eid. Online Ramadan sales tend to start before the month does, so it is worth making the list in January.',
        quick: 'For the home: a robot vacuum before guests arrive, an air purifier and a smart display in the kitchen. For evenings: a good speaker and warm lights. For Eid gifts: Switch 2, iPad, Apple Watch or AirPods Pro 3.',
        picks: [
            { id: 'roborock-qrevo-curv-2-pro', why: 'With family and friends over most evenings, floors need cleaning every day. Let it run while you are at work and the majlis is ready by iftar.' },
            { id: 'echo-show-8-2025', why: 'Recipes, timers and video calls with family abroad, hands-free in the kitchen during the busiest hour of the day.' },
            { id: 'nespresso-vertuo-up', why: 'Coffee for a full table after iftar without standing at the counter for half an hour.' },
            { id: 'mijia-smart-air-purifier-6', why: 'Takes cooking smells and dust out of the living room before guests sit down.' },
            { id: 'philips-hue-starter', why: 'Warm, low light for the evening, and you can set it to come on by itself around sunset.' },
            { id: 'kindle-2026', why: 'For anyone who wants more reading and less scrolling this month. Light enough to hold for hours.' },
            { id: 'anker-nano-power-bank-10k', why: 'Evenings out run late. It keeps a phone alive from iftar until suhoor and fits in a pocket.' },
            { id: 'switch2', why: 'The Eid gift children ask for, and one that cousins can play together over the long weekend.' },
            { id: 'ipad-a16', why: 'A practical Eid gift for a student: school work, drawing and films on one screen.' },
            { id: 'apple-watch-series-12', why: 'A generous Eid gift for someone with an iPhone, for health, calls and everyday reminders.' },
            { id: 'airpods-pro-3', why: 'Small, easy to wrap and hard to get wrong for an iPhone owner. Good for the Eid flight too.' },
            { id: 'galaxy-a57', why: 'A sensible new phone for a parent or a teenager, without paying flagship money.' }
        ],
        faq: [
            { q: 'When does Ramadan 2027 start in the UAE?', a: 'It is expected to begin around 8 February 2027. The exact day depends on the moon sighting and is confirmed by the UAE authorities.' },
            { q: 'When is Eid Al Fitr 2027?', a: 'Eid Al Fitr is expected around 9 or 10 March 2027, depending on the moon sighting.' },
            { q: 'When do Ramadan sales start on Amazon.ae?', a: 'In 2026 the Amazon.ae Ramadan sale started on 27 January, about three weeks before the month began. The 2027 dates have not been announced, so start checking from mid-January.' },
            { q: 'What is the Great Online Sale?', a: 'It is a Dubai-wide online sale planned for March 2027, before Eid. The exact dates have not been announced.' },
            { q: 'What tech makes a good Eid gift?', a: 'For children, a Switch 2 or an iPad. For adults, AirPods, a smartwatch or a Kindle. If you are not sure, choose something they can use from day one without buying extras.' }
        ]
    },
    {
        slug: 'uae-shopping-calendar', category: null, updated: 'December 2026', calendar: SHOPPING_CALENDAR,
        title: 'UAE Shopping Calendar 2027: Every Festival, Sale and Gift Date',
        seoTitle: 'UAE Shopping Calendar 2027: Sales, Festivals & Gift Dates',
        description: 'All the UAE dates that matter for buying tech in 2027: DSF, Ramadan, Eid, the new Electronics Festival, Summer Surprises, Back to School, Diwali and White Friday.',
        intro: 'The UAE celebrates everything, and almost every celebration comes with a sale. This is the full year on one page: what is happening, when, and what is worth buying each time. Moon-based dates such as Ramadan and Eid are estimates, and some sales have not announced their exact days yet.',
        quick: 'Buy gifts and consoles during DSF, home tech before Ramadan, laptops in August and big-ticket items on White Friday. New for 2027: a 10-day Electronics Festival in April.',
        picks: [
            { id: 'macbook-air-m5', why: 'The laptop to watch in August. If you can wait for Back to School, compare it with the student offers then.' },
            { id: 'ps5-slim', why: 'Console bundles tend to appear at the end of the year, from White Friday to the Dubai Shopping Festival.' },
            { id: 'roborock-saros-20-sonic', why: 'Robot vacuums are worth checking before Ramadan, during the Home Festival in October and on White Friday.' },
            { id: 'echo-dot-2026', why: 'Amazon\'s own devices are the classic Prime Day purchase. If it is not urgent, wait for it.' },
            { id: 'galaxy-s26-ultra', why: 'Android flagships usually get better offers than new iPhones, so any big sale is a good moment to look.' },
            { id: 'xiaomi-smart-band-11', why: 'The low-risk way to join the Dubai Fitness Challenge in November.' }
        ],
        faq: [
            { q: 'What is the best month to buy electronics in the UAE?', a: 'November, for White Friday, is the biggest sale of the year for electronics. The Dubai Shopping Festival in December and January and Back to School in August are the next ones to check.' },
            { q: 'What is the Dubai Electronics Festival?', a: 'It is a new 10-day event planned for April 2027 and dedicated to electronics. The exact dates have not been announced.' },
            { q: 'When is Dubai Summer Surprises 2027?', a: 'From 1 July to 29 August 2027, with a Back to School campaign from 2 to 29 August.' },
            { q: 'When is White Friday 2027?', a: 'Black Friday falls on 26 November 2027. Amazon.ae calls its sale White Friday and usually starts it several days before; the 2027 dates have not been announced.' },
            { q: 'Are festival prices always better?', a: 'Not always. Check the price of the product for a week or two before the sale and compare that figure, not the crossed-out one.' }
        ]
    },
    {
        slug: 'valentines-day-tech-gifts-uae', ends: '2027-02-14', category: null, updated: 'December 2026',
        title: "Valentine's Day Tech Gifts in the UAE: Ideas They Will Actually Use",
        seoTitle: "Valentine's Day Tech Gifts in the UAE: Useful Ideas",
        description: "Valentine's Day tech gifts available on Amazon.ae: earbuds, watches, e-readers, cameras and small gifts that last longer than flowers.",
        intro: "Valentine's Day is on Sunday 14 February, and in 2027 it falls during Ramadan, so many couples will keep it quiet or celebrate in the evening. A small gift that gets used every day fits the moment better than a big gesture. These are easy to order and do not need a size.",
        quick: 'With an iPhone: AirPods Pro 3. With a Samsung: Galaxy Buds4 Pro. Loves reading: Kindle Colorsoft. Loves travel: DJI Osmo Pocket 4. Small gift: JBL Go 5.',
        picks: [
            { id: 'airpods-pro-3', why: 'The safe choice for someone with an iPhone. Used every day, on calls, flights and at the gym.' },
            { id: 'galaxy-buds4-pro', why: 'The same idea for someone with a Samsung phone, which is where these earbuds work best.' },
            { id: 'kindle-colorsoft-signature-2026', why: 'For someone who reads in bed: book covers and highlights in colour. Load a book you both like before you wrap it.' },
            { id: 'apple-watch-se-3', why: 'A first Apple Watch without paying for features most people never open.' },
            { id: 'dji-osmo-pocket-4', why: 'For the couple that travels. Steady video from something that fits in a jacket pocket.' },
            { id: 'marshall-emberton-iii', why: 'A speaker that looks good on a shelf and is small enough for a picnic at the beach.' },
            { id: 'philips-hue-play-light-bar', why: 'Soft coloured light behind the TV for film nights at home.' },
            { id: 'jbl-go-5', why: 'Small, colourful and easy on the budget.' }
        ],
        faq: [
            { q: "When is Valentine's Day 2027?", a: "Valentine's Day is on Sunday 14 February 2027. It is expected to fall during Ramadan, so plan dinner after sunset and check restaurant times." },
            { q: 'What is a good tech gift for a girlfriend, boyfriend, wife or husband?', a: 'Start from the phone they use: AirPods for an iPhone, Galaxy Buds for a Samsung. If they read, a Kindle; if they travel, a small camera or a power bank.' },
            { q: 'Can I send a gift directly to someone in the UAE?', a: 'Many products on Amazon.ae can be sent to another address, and some offer a gift option at checkout. Check the delivery date before you pay.' }
        ]
    },
    {
        slug: 'mothers-day-tech-gifts-uae', ends: '2027-03-21', category: null, updated: 'December 2026',
        title: "Mother's Day in the UAE: Tech Gifts for Mum",
        seoTitle: "Mother's Day Gifts in the UAE: Tech Ideas for Mum",
        description: "Mother's Day in the UAE is on 21 March. Tech gifts for mum on Amazon.ae: easy to set up, useful at home and good for staying in touch with family abroad.",
        intro: "In the UAE Mother's Day is on 21 March, not in May as in many other countries, so it is easy to miss. In 2027 it comes less than two weeks after Eid. We picked gifts that are simple to set up, because the best present includes doing that part for her.",
        quick: 'Loves reading: Kindle Paperwhite. Loves coffee: Nespresso Vertuo Up. Family abroad: Echo Show 8. Keeping active: Apple Watch SE 3 or Fitbit Air. Small gift: AirTag for the keys.',
        picks: [
            { id: 'kindle-paperwhite-2026', why: 'Large text, no glare by the pool and no notifications. Set up her account first and add two or three books.' },
            { id: 'echo-show-8-2025', why: 'Video calls with the grandchildren without holding a phone, and family photos on the screen the rest of the day.' },
            { id: 'nespresso-vertuo-up', why: 'A good coffee with one button. Add a box of capsules so it works on the first morning.' },
            { id: 'apple-watch-se-3', why: 'For a mum with an iPhone who walks or trains. It also makes it easier not to miss a call.' },
            { id: 'fitbit-air', why: 'Tracks activity and sleep in a light band, for someone who does not want another screen.' },
            { id: 'dyson-hushjet-purifier-compact', why: 'A quiet purifier for the bedroom, welcome in the dusty months.' },
            { id: 'bose-qc-ultra-headphones-2', why: 'Comfortable headphones that make long flights home much quieter.' },
            { id: 'airtag-2-4-pack', why: 'For keys, handbag and suitcase. A small gift that saves time every week.' }
        ],
        faq: [
            { q: "When is Mother's Day in the UAE?", a: "Mother's Day in the UAE is on 21 March every year. In 2027 that is a Sunday." },
            { q: "Is it the same day as in other countries?", a: "No. The United States and many other countries celebrate it on the second Sunday of May, Spain on the first Sunday of May and the United Kingdom on a Sunday in spring that changes every year. If your family is abroad, check their date." },
            { q: 'What tech gift is easiest to use?', a: 'A Kindle or a smart display with a screen. Both do one or two things very well and need almost no maintenance once they are set up.' }
        ]
    },
    {
        slug: 'dubai-electronics-gaming-festival-guide', ends: '2027-04-30', category: null, updated: 'December 2026',
        title: 'Dubai Electronics Festival and Games Festival 2027: What to Look For',
        seoTitle: 'Dubai Electronics Festival 2027: Dates & What to Buy',
        description: 'April 2027 brings a new 10-day Dubai Electronics Festival and the Esports and Games Festival (9–25 April). What to compare on Amazon.ae before you buy.',
        intro: 'April 2027 is the month for tech in Dubai. A new 10-day Electronics Festival has been announced, still without exact dates, and the Dubai Esports and Games Festival runs from 9 to 25 April, with GameExpo from 23 to 25 April at Dubai World Trade Centre. Events like these are good for trying products in person. Before you pay, check the same model on Amazon.ae.',
        quick: 'Try in person, compare online. Laptops: MacBook Air M5 or ASUS TUF A16. Handhelds: Steam Deck OLED or ROG Xbox Ally X20. Phones: Galaxy S26 Ultra. Accessories: headsets and controllers.',
        picks: [
            { id: 'macbook-air-m5', why: 'The laptop we would choose for most people. Try the screen size in person, then compare the final price.' },
            { id: 'asus-tuf-gaming-a16-2026', why: 'A gaming laptop at a sensible level. Check the exact graphics card and memory, because the name stays the same across versions.' },
            { id: 'steam-deck-oled', why: 'If you have a Steam library, hold one at the festival. The size is the thing to decide on.' },
            { id: 'rog-xbox-ally-x20', why: 'The premium handheld for Windows and Xbox players. Compare it side by side with the Steam Deck.' },
            { id: 'ps5-pro', why: 'Worth it with a good 4K TV. Look at what each bundle includes, not only at the console.' },
            { id: 'galaxy-s26-ultra', why: 'Android flagships are the phones that move most in price during events.' },
            { id: 'samsung-odyssey-oled-g6-g60sf', why: 'OLED is something you need to see. Look at it in a dark area if you can, then check the panel size on the listing.' },
            { id: 'steelseries-arctis-nova-7-gen-2', why: 'Try a headset on for ten minutes before deciding: comfort matters more than the specs.' },
            { id: 'meta-quest-3s', why: 'Virtual reality is hard to judge from a video. A demo tells you in five minutes if it is for you.' }
        ],
        faq: [
            { q: 'When is the Dubai Electronics Festival 2027?', a: 'It has been announced as a 10-day event in April 2027. The exact dates and venue had not been published when we wrote this guide.' },
            { q: 'When is the Dubai Esports and Games Festival 2027?', a: 'From 9 to 25 April 2027. GameExpo, its main event, is from 23 to 25 April at Dubai World Trade Centre.' },
            { q: 'Is it better to buy at the festival or online?', a: 'It depends on the product. Compare the exact model number, the warranty and the delivery, and check whether the offer needs a specific bank card.' },
            { q: 'What should I check before buying a laptop at an event?', a: 'The exact processor, memory and storage, the keyboard layout and whether it has a UAE warranty. Two laptops with the same name can be quite different inside.' }
        ]
    }
];

module.exports = { SEASONAL_GUIDES, SHOPPING_CALENDAR };
