/*
 * toroid.fyi — the urgent messages behind the red badges on the ring.
 * © ThinkWell Labs.
 *
 * One or two per toroid: what a visitor most needs to know from that form,
 * whether or not they already do. Every message is quoted word for word from a
 * page on this site and links to where it is said; nothing here is written for
 * the badge. The splash's "URGENT MESSAGES: N" and every badge count are
 * computed from this list, so adding or removing an entry changes them all.
 *
 * Entry shapes:
 *   { q: 'verbatim text', src: '/page/', from: 'Page name' }
 *   { cells: [['column header', 'verbatim cell'], ...], src, from }   (a table row, with its own headers)
 * Check every quote against its page with: node tools/check-urgent.mjs
 */
window.TWL_URGENT = {
  '/poly/': [
    { q: 'Civil society, the public-sector workforce, the oversight that holds the system up. Named as targets and mapped, cell by cell, as counter-substrates to neutralize.',
      src: '/substrate-attack/', from: 'The Substrate Attack' },
    { q: 'Polymorphic Catalysis Toroid — instrument. Relational: 137 actors, 118 targets, 349 operational cells, 130 actor-actor relationships, 50 wormhole backchannels.',
      src: '/about/', from: 'About' }
  ],
  '/matrix/': [
    { q: 'The cyan return arcs encode the most consequential property: erosion is self-fueling. Democratic decline increases susceptibility to economic extraction; epistemic fragmentation enables future narrative manipulation; institutional decay reduces regulatory correction capacity.',
      src: '/research/circulatory-pressure/', from: 'Circulatory Pressure Architectures' }
  ],
  '/book/': [
    { q: 'COMPOSITE INDEX AT TWO CHECKPOINTS. OBBBA / MEDICAID SCORED 16 BEFORE ENACTMENT AND 85 AFTER: SIXTY-NINE POINTS.',
      src: '/book/', from: 'Named and Counted' },
    { q: 'Three prior reforms in the low genuine band; seven current architectures from the high band into the extreme.',
      src: '/book/', from: 'Named and Counted' }
  ],
  '/substrate-attack/': [
    { q: 'Every obfuscated sabotage recorded on this site is, at bottom, an attack on the nation\'s financial health and a redirection of its value from common good to private capture.',
      src: '/substrate-attack/', from: 'The Substrate Attack' },
    { q: 'When the means of seeing are removed, the attack goes invisible to the people standing inside it. They live in it blindly — not because they are blind, but because the lights were taken out.',
      src: '/substrate-attack/', from: 'The Substrate Attack' }
  ],
  '/removal/': [
    { q: 'Every million people expelled erases roughly $8.9B in annual tax revenue — against the $96.7B this workforce paid in 2022, including the Social Security and Medicare it is barred from ever drawing. The revenue does not migrate; it is destroyed.',
      src: '/removal/', from: 'The Removal Economy' },
    { q: '2025 was the deadliest year in ICE custody since 2004 — 31 deaths, roughly one every six days, with December the deadliest month on record.',
      src: '/removal/', from: 'The Removal Economy' }
  ],
  '/sabbot/': [
    { q: 'It will not be fixed cheaply, and most likely not fixed at all — leaving the space for a purer propagandist state media to replace it.',
      src: '/sabbot/register/', from: 'Instance register · locked forecast PRED-2026-09-22' },
    { cells: [
        ['Claim', 'P1 · Not fixed cheaply'],
        ['Falsified if', 'Any of CNN, MS NOW or Politico restored without a court compelling it.'],
        ['Check on', '2026-12-21']
      ],
      find: 'P1 · Not fixed cheaply',
      src: '/sabbot/register/', from: 'Instance register · locked forecast PRED-2026-09-22' }
  ],
  '/play/': [
    { q: 'The shared, resolvable world — what remains when every actor commits in the dark. Modeled directly: the commons of agreed reality as the thing under pressure.',
      src: '/substrate-attack/', from: 'The Substrate Attack' }
  ],
  '/santas/': [
    { q: 'The 2025 bill added $3.4T to deficits, delivered tax cuts first, and starts its Medicaid and SNAP cuts in January 2027, the same week Democrats take Congress.',
      src: '/santas/', from: 'Two Santas' },
    { q: 'Its second stage began early: a month before the midterms, the White House priced the other side\'s agenda at $355,000 per household.',
      src: '/santas/', from: 'Two Santas' }
  ],
  '/cycles/': [
    { q: 'Two independent cycles make a torus; obfuscation is the work of keeping the second one from closing.',
      src: '/cycles/', from: 'The Two Cycles' }
  ],
  '/system/': [
    { q: 'This is the index beneath the instruments. New to the vocabulary? The coined predicates define the terminology.',
      src: '/system/', from: 'The System' }
  ]
};
window.TWL_URGENT_TOTAL = Object.keys(window.TWL_URGENT).reduce(function (n, k) { return n + window.TWL_URGENT[k].length; }, 0);

// What this visitor has already opened, kept only in their own browser (local storage, never sent).
// Each gate is remembered against a fingerprint of its messages, so new or changed messages count as unread again.
window.TWL_URGENT_READ = (function () {
  var KEY = 'twl-urgent-read', DATA = window.TWL_URGENT, read = {};
  try { read = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { read = {}; }
  function sig(href) {
    var t = JSON.stringify(DATA[href] || []), h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return String(h);
  }
  function isRead(href) { return read[href] === sig(href); }
  function markRead(href) {
    read[href] = sig(href);
    try { localStorage.setItem(KEY, JSON.stringify(read)); } catch (e) {}
  }
  function unread() {
    return Object.keys(DATA).reduce(function (n, k) { return n + (isRead(k) ? 0 : DATA[k].length); }, 0);
  }
  return { isRead: isRead, markRead: markRead, unread: unread };
})();
