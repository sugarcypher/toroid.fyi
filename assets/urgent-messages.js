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
  '/cost/': [
    { q: 'The costs tabulated in the live instance are not projections. They were charged in the current term, to households that were not asked, through channels that exist so that they would be: a tax imposed without a vote and held unlawful; troops sent into states over their governors\' objection and ordered home by courts; a war continued after both chambers of Congress directed withdrawal; appropriations cancelled by letting the clock run; the press removed from the room until a court put it back in the building.',
      src: '/cost/', from: 'The Real Cost' },
    { q: 'On 3 November 2026 the households were asked. Their answer is the channel working, late; it does not reprice what was charged before it.',
      src: '/cost/', from: 'The Real Cost' }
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
