// BlogPulse's intro video (repo-site › VIDEO.md › 1b): the real script in the Scriptable emulator with the scenario's
// invented blogs and posts. Scan the new posts, read one post's TL;DR in place, rate it, then open the Story that
// blends the latest posts. The AI answers come from docs/site/scenario.js, so every recording is the same.
//
//   node ../app-blueprints/repo-site/tools/record-video.js .    → docs/media/intro.mp4
//   node ../app-blueprints/repo-site/tools/video-card.js .      → docs/media/intro-card.webp
'use strict';
module.exports = {
  emulator: true,
  caption: 'New posts scanned, one read as a TL;DR and rated, then the Story, sped up.',
  shot: { id: 'video', settings: {} },
  settle: 3400,
  run: async (h) => {
    await h.wait(2600);
    await h.scrollTo(160, 1600); await h.wait(1800);
    const id = await h.page.evaluate(() => { const b = [...document.querySelectorAll('.tlbtn')].find((x) => /telemetry|playback|Netflix/i.test((x.closest('[id^="c-"]') || {}).textContent || '')) || document.querySelector('.tlbtn'); return b ? b.dataset.id : null; });
    await h.tap(`.tlbtn[data-id="${id}"]`, 400);
    await h.wait(5200);   // the TL;DR opens in place (the scenario's AI answer), long enough to read
    await h.tap(`[data-act="rate"][data-id="${id}"][data-v="3"]`, 2600);
    await h.scrollTo(0, 1200); await h.wait(600);
    await h.tap('.tab.story-tab', 600);
    await h.wait(3800);
    await h.scrollTo(420, 2400); await h.wait(3000);
    await h.scrollTo(900, 2400); await h.wait(3400);
  },
};
