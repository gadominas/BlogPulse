// BlogPulse's one-minute promo film (app-blueprints repo-site PROMO.md): Marius, from the site's story, follows a dozen
// engineering blogs and has ten minutes a morning for them, without opening every blog or reading whole posts to find
// the point. The app's part is the real BlogPulse.js in the Scriptable emulator with scenario.js's invented posts and
// its scripted AI answers, given a short pause like a model's so the screen lands on the voice's words.
//
//   node ../app-blueprints/repo-site/tools/promo.js .     → docs/media/promo.mp4, site/assets/media/promo.vtt, promo-poster.jpg
'use strict';
const fs = require('fs');
const path = require('path');
const sc = require('./scenario');
const video = require('./video');

// The scenario's own AI answers, with a pause the take sets (ms) before each one arrives.
const AI = sc.fixtures(video.shot).routes.find((r) => r.match === 'api.anthropic.com/v1/messages');
const pause = { ai: 0 };

// When a chapter's narration says a word, in ms from the chapter's start (timing.json, written by the voice step).
function word(id, w) {
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw', 'promo', 'timing.json'), 'utf8'));
  const b = T.beats.find((x) => x.id === id), hit = b && b.words.find((x) => x[0].toLowerCase().startsWith(w.toLowerCase()));
  if (!hit) throw new Error(`no word "${w}" in the ${id} narration`);
  return Math.round((T.lead + hit[1]) * 1000);
}
const TELEMETRY = `.tlbtn[data-id]`;   // narrowed to the Netflix post below, as in video.js

module.exports = {
  voice: 'af_heart',
  say: [['\\bMarius\\b', 'Mahrius'], ['TL;DR', 'T-L-D-R']],   // spelled for the voice; captions keep the real words
  tagline: ['Scan.', 'Read.', 'Rate.'],
  shot: video.shot,
  routes: [{ match: 'api.anthropic.com/v1/messages', respond: async (req) => Object.assign({ delay: pause.ai }, await AI.respond(req)) }],
  settle: 4800,   // past the launch screen and the open check's toast (scenario.js)
  cover: { shots: ['story', 'scan'] },   // the site's poster: the front phone, then the one behind (promo.js › cover)
  site: {
    headline: 'Marius catches up on his blogs in a minute',
    lead: 'A dozen engineering blogs and ten minutes a morning. BlogPulse checks them all, opens the gist of a post in place, and blends the rest into one short Story.',
    label: 'Marius opens BlogPulse: new posts from his blogs grouped by day and summarised; he opens a TL;DR in place, rates the post three stars, reads the Story that blends the latest posts, and listens to it',
    note: 'BlogPulse\'s real screens, recorded in the Scriptable emulator. The blog names come from the app\'s built-in list; the posts, summaries and story are invented, with the AI\'s answers scripted. The voice is synthetic. Not affiliated with Feedly, Anthropic, OpenAI or any blog shown.',
  },
  intro: { question: 'Too many tech blogs,<br>and no time to read them?', vo: 'Too many tech blogs, and no time to read them? Meet BlogPulse.', cue: 'Meet' },
  problem: {
    title: 'Meet Marius.', line: 'A dozen engineering blogs, and ten minutes a morning.',
    vo: 'Marius follows a dozen engineering blogs, and has ten minutes a morning for them. Keeping up means opening every blog to see what\'s new, and reading whole posts to find the point. He\'d rather not.',
    props: [{ emoji: '📰', label: 'A dozen engineering blogs', cue: 'dozen' }, { emoji: '☕', label: 'Ten minutes a morning', cue: 'minutes' }],
    chores: [{ icon: '🗂️', text: 'Opening every blog to see what\'s new', cue: 'opening' }, { icon: '📜', text: 'Reading whole posts to find the point', cue: 'reading' }],
    strike: 'not',
  },
  chapters: [
    { id: 'scan', kick: 'Scan', title: 'Scan.', line: 'Every blog checked when he opens the app. What\'s new, by day, summarised.', min: 6,
      vo: 'He opens BlogPulse, and it checks every blog for him. New posts come grouped by day, each with a short summary.',
      run: async (h) => {
        await h.at(word('scan', 'grouped') - 600);
        await h.scrollTo(100, 2200);
      } },
    { id: 'read', kick: 'Read', title: 'The gist, in place.', line: 'A TL;DR opens right under the post. ✦ AI', min: 7,
      vo: 'One catches his eye. He taps TL;DR, and the gist opens right under the post: what changed, and why it matters.',
      run: async (h) => {
        const id = await h.page.evaluate(() => { const b = [...document.querySelectorAll('.tlbtn')].find((x) => /telemetry/i.test((x.closest('[id^="c-"]') || {}).textContent || '')); return b ? b.dataset.id : null; });
        const tap = word('read', 'taps') - 150;
        pause.ai = Math.max(300, word('read', 'gist') - tap - 900);   // "Reading and summarising…", then the gist on the word
        await h.at(tap);
        await h.tap(`${TELEMETRY}[data-id="${id}"]`, 0);
        await h.until(`!!document.querySelector('.tli .tli-lead')`, 20000);
        pause.ai = 0;
        h.state.post = id;
        await h.at(word('read', 'what') - 200);
        await h.page.evaluate((id) => { const c = document.querySelector('#c-' + id); if (c) window.scrollTo({ top: window.scrollY + c.getBoundingClientRect().top - 120, behavior: 'smooth' }); }, id);
      } },
    { id: 'rate', kick: 'Rate', title: 'Rate.', line: 'Three stars. Picks finds more posts like the ones he rates highest.', min: 6,
      vo: 'He gives it three stars, and Picks learns to find more posts like the ones he rates highest.',
      run: async (h) => {
        const star = `[data-act="rate"][data-id="${h.state.post}"][data-v="3"]`;   // the stars, mid-screen, before the voice names them
        await h.page.evaluate((sel) => { const s = document.querySelector(sel); if (s) window.scrollTo({ top: window.scrollY + s.getBoundingClientRect().top - 520, behavior: 'smooth' }); }, star);
        await h.at(word('rate', 'three') - 250);
        await h.tap(star, 0);
        await h.at(word('rate', 'Picks') - 450);
        await h.scrollTo(0, 500);
        await h.tap('.tab[data-v="picks"]', 0);
      } },
    { id: 'story', kick: 'Story', title: 'One short read.', line: 'The latest posts blended into one Story, every claim cited. ✦ AI', min: 8,
      vo: 'Then the Story: the latest posts blended into one short read, and every claim links back to its post.',
      run: async (h) => {
        pause.ai = 1400;   // "Writing your story…", then the story as the voice says "blended"
        await h.at(word('story', 'Story') - 500);
        await h.tap('.tab.story-tab', 0);
        await h.until(`!!document.querySelector('article.story .st-h')`, 20000);
        pause.ai = 0;
        await h.at(word('story', 'every') - 300);
        await h.page.evaluate(() => { const s = document.querySelector('.st-sec'); if (s) window.scrollTo({ top: window.scrollY + s.getBoundingClientRect().top - 140, behavior: 'smooth' }); });
      } },
    { id: 'listen', kick: 'Listen', title: 'Or listen.', line: 'The Story read aloud, the sentence being read highlighted.', min: 6,
      vo: 'And on the tram, he listens to it instead.',
      run: async (h) => {
        await h.scrollTo(0, 900);
        await h.at(word('listen', 'listens') - 400);
        await h.tap('[data-act="listenstory"]', 1200);
        await h.tap('[data-act="plread"]', 0);
      } },
  ],
  outro: {
    vo: 'BlogPulse. Scan, read, rate. Free and open source, for your iPhone.',
    facts: ['Free and open source · for iPhone and iPad, in the free Scriptable app', 'AI is optional, with your own Claude or OpenAI key'],
    url: 'gadominas.github.io/BlogPulse',
    fine: 'Blog names from the app\'s built-in list; posts, summaries and story invented, with the AI\'s answers scripted. Not affiliated with Feedly, Anthropic, OpenAI or any blog shown.',
  },
};
