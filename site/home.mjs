import {starterArchive} from './create.mjs'
import {movie,poster,captions,demoTurn,prideMovie,pridePoster,prideTranscript} from './demo.mjs'

const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const repo='https://github.com/ai3d-dev/autopoiesis'
const site='https://autopoiesis.worldneverends.com'
const icon=(path,view='0 0 24 24')=>`<svg viewBox="${view}" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const arrow=icon('<path d="M6 18 18 6M6 6h12v12"/>')
const play=icon('<path d="M5 3.8a1.2 1.2 0 0 1 1.8-1L21 11a1.2 1.2 0 0 1 0 2L6.8 21.2a1.2 1.2 0 0 1-1.8-1Z" stroke="none" fill="currentColor"/>')
const watch=icon('<circle cx="12" cy="12" r="10"/><path d="M10 8v8l6-4Z" fill="currentColor" stroke="none"/>')
const download=icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>')
const star=icon('<path d="M10 4q.4 8 8 9-7.6.4-8 9Q9.6 13.4 2 13q7.6-1 8-9ZM19 2v6m-3-3h6"/>')
const copy=icon('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>')
function links(g) {
 return `<div class="links"><a href="${g.agent}">Agent file ${arrow}</a><a href="${g.source}">Source ${arrow}</a><a href="${g.download}" download>Offline game ${download}</a></div>`
}
const question='Can a game give birth to another?'
const experiment='Play Baylight in a magical San Francisco. Give your AI agent the gift you find, turn its song into the first clue of a new 3D game and leave a gift for the next player.'
const cycle=[
 ['Play',play],
 ['Discover',icon('<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M8 10.5h5m-2.5-2.5v5"/>')],
 ['Give',icon('<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C2 8 5 1 8 3c2 1 4 5 4 5Zm0 0c10 0 7-7 4-5-2 1-4 5-4 5Z"/>')],
 ['Create',star],
 ['Pass it on',icon('<path d="M4 21v-3c0-5 3-9 9-9h1V3l8 8-8 8v-6h-1c-4 0-7 3-9 8Z"/>')]
]
export function home(catalog){
 const [first,...others]=catalog
 const title=escapeHTML(first.title)
 const description=escapeHTML(first.description)
 return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Autopoiesis · ${question}</title>
<meta name="description" content="${experiment}">
<meta name="theme-color" content="#071421">
<link rel="canonical" href="${site}/">
<meta property="og:title" content="Autopoiesis · ${question}">
<meta property="og:description" content="${experiment}">
<meta property="og:image" content="${first.cover}">
<meta property="og:type" content="website">
<meta property="og:url" content="${site}/">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/seed.svg">
<link rel="alternate" type="application/json" href="/games.json">
<link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/home.js"></script>
</head><body>
<main>
<section class="stage" id="games">
 <img class="scene" fetchpriority="high" src="/games/${first.slug}/cover.jpg" alt="Two luminous branches circle the Ferry Building clock like an iris.">
 <header class="bar">
  <a class="brand" href="/"><img src="/assets/seed.svg" width="42" height="42" alt="">Autopoiesis</a>
  <nav aria-label="Collection"><a href="/AGENTS.md">Agent guide</a><a class="git" href="${repo}">GitHub ${arrow}</a><a class="submit" href="${repo}/blob/main/CONTRIBUTING.md">Submit a game ${arrow}</a></nav>
 </header>
 <div class="overture">
  <div class="intro">
   <div class="eyebrow"><b></b>A San Francisco experiment</div>
   <h1>Can a game <br>give birth to <br><em>another?</em></h1>
   <p>Line up two otters’ paws in a photo to wake San Francisco Bay. Your gift is a creature that sings three notes. Can you and your AI turn its song into the first clue of a new 3D game?</p>
   <div class="actions"><a class="button primary" href="/${first.slug}/">${play} Play ${title}</a><a class="button outline" href="#create">${star} Make the next game</a></div>
   <p class="play-note">
    <a class="watch" href="#demo">${watch} Watch demo · 1 min</a>
    <a class="watch" href="#pride-lights">${watch} Pride Lights · 2 min</a>
    <span>All you need to play is a browser.</span>
   </p>
  </div>
  <div class="seed">
   <div class="eyebrow">Generation 0 · The first seed</div>
   <a href="#baylight">${title} ${icon('<path d="M12 4v15m-6-6 6 6 6-6"/>')}</a>
  </div>
 </div>
 <ol class="cycle" aria-label="How each game leads to the next">${cycle.map(([word,mark])=>`<li>${mark}${word}</li>`).join('')}</ol>
</section>
<section class="demo" id="demo" aria-labelledby="demo-title" tabindex="-1">
 <video controls playsinline preload="none" width="1280" height="720" aria-labelledby="demo-title" poster="${poster}" src="${movie}">
  <track kind="captions" label="English" srclang="en" src="${captions}">
  <a href="${movie}">Watch Pass the Brush (MP4)</a>
 </video>
 <div>
  <div class="eyebrow">${title} · 1 min demo</div>
  <h2 id="demo-title">Pass the Brush</h2>
  <p>Watch a player and their AI turn the Ferry Building clock into a cat’s eye. Try your own stroke, then choose <strong>Pass the brush</strong> and paste the invitation into your AI chat.</p>
  <a class="button primary" href="${escapeHTML(demoTurn)}">${star} Draw the other eye</a>
  <p class="credit">${title} by Yosun Chang with OpenAI Codex. Adapted from <a href="https://worldneverends.com/go/1,3?rev=${first.world.rev}">San Francisco</a> by the same creators (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). <a href="/games/${first.slug}/game.json">Full credits</a></p>
 </div>
</section>
<section class="demo" id="pride-lights" aria-labelledby="pride-title" tabindex="-1">
 <video controls playsinline preload="none" width="1280" height="720" aria-labelledby="pride-title" poster="${pridePoster}" src="${prideMovie}">
  <a href="${prideMovie}">Watch Pride Lights (MP4)</a>
 </video>
 <div>
  <div class="eyebrow">Short film · 2:06</div>
  <h2 id="pride-title">Pride Lights</h2>
  <p>Watch three glow balls caught above Market Street become a jellyfish’s song at Coit Tower. One note changes, and the song travels to Baylight. Choose <strong>Play with the tree</strong> to answer it.</p>
  <a class="button primary" href="/frames/baylight.html#duet=IRIS-03-212">${play} Play the duet in Baylight</a>
  <p class="credit">English captions · <a href="${prideTranscript}">Read the transcript</a><br>
  Film by Yosun Chang with OpenAI Codex. Voice via ElevenLabs. Adapted from <a href="https://worldneverends.com/go/0,3?rev=af74cedbf609a2bdbfb49c0a66648e455f36f092">San Francisco</a> by the same creators (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</p>
 </div>
</section>
${others.length?`<section class="library"><span class="eyebrow">More games</span><div class="grid">${others.map(g=>`<article><a href="/${g.slug}/"><img src="/games/${g.slug}/cover.jpg" loading="lazy" alt=""><h3>${escapeHTML(g.title)}</h3></a><p>${escapeHTML(g.description)}</p>${links(g)}</article>`).join('')}</div></section>`:''}
<section id="create" class="create">
 <div class="pitch">
  <div class="eyebrow">${star} Baylight Create</div>
  <h2>How many generations can grow from one gift?</h2>
  <p>That’s the Autopoiesis experiment. A tiny whale sings three notes in ${title}. In your game, could its song guide a lost ferry through the fog?</p>
  <p><strong>Found a gift?</strong> Open the lotus in <a href="/${first.slug}/">${title}</a>. Choose <strong>Make a game</strong>, then <strong>Copy game prompt</strong>. Paste it into your coding agent to bring your creature and its song into the next game.</p>
  <p><strong>Starting from scratch?</strong> Use the <a href="#prompt">starter prompt</a>. World Never Ends supplies the 3D city.</p>
  <p>Leave a new gift and a prompt in your ending. <a href="${repo}/blob/main/CONTRIBUTING.md">Submit your game on GitHub</a> so another player can carry it on.</p>
 </div>
 <div class="prompt">
  <label for="prompt">Start without a gift</label>
  <textarea id="prompt" rows="10" spellcheck="false">Make a short 3D mystery in San Francisco with World Never Ends. Hide a clue in a landmark. If I supply a gift, keep its details and make it the first clue. Otherwise invent one.

End with a new gift and a prompt the next player can copy. Test whether a fresh agent can use that prompt alone to start another game.

If we’re continuing this game, read its NEXT.md. Otherwise start with START.md in the starter ZIP or ${site}/create/START.md

Verify one step at a time. Save the files and credits. Record progress and the next step in NEXT.md. Show me a playable prototype, then test a separate offline build. Wait for my approval before sharing anything publicly.</textarea>
  <div class="copyrow">
   <button class="button primary" id="copy">${copy} Copy starter prompt</button>
   <a class="button outline" href="${starterArchive}" download>${download} Starter ZIP</a>
  </div>
  <p id="message" role="status"></p>
  <p class="hint">Plan the puzzle in ChatGPT or Claude. To build and test it, use an agent with file and browser access. Attach the ZIP if it can’t open links.</p>
 </div>
 <div>
  <details class="journey">
   <summary>Explore the seven stages</summary>
   <ol>
    <li><b>Discover</b> Find a detail in a world you love.</li>
    <li><b>Enter</b> Load the live scene and touch a surface.</li>
    <li><b>Play</b> Make one gesture work from start to finish.</li>
    <li><b>Surprise</b> Hide the clue in the shape of the place.</li>
    <li><b>Transform</b> Let the gesture wake something alive.</li>
    <li><b>Refine</b> Test a miss, a win and replay across devices.</li>
    <li><b>Summit</b> Verify offline play and leave a gift for the next creator.</li>
   </ol>
  </details>
  <div class="links"><a href="/create/START.md">Read the first step ${arrow}</a><a href="/create/steps/offline.md">Build offline ${arrow}</a><a href="${repo}/blob/main/CONTRIBUTING.md">How to submit ${arrow}</a></div>
 </div>
</section>
<section class="archive" id="baylight">
 <div class="still"><img loading="lazy" src="/assets/keepers.jpg" alt="Two bronze sea otters hold the halves of a glowing pearl."></div>
 <div><div class="eyebrow">Generation 0 · Ferry Building</div>
  <h2>Inside ${title}</h2>
  <p>${description}</p>
  <p>Explore this world of magical realism in <a href="https://worldneverends.com/go/1,3?rev=${first.world.rev}">GPT-6.3 Astra San Francisco ${arrow}</a> from World Never Ends. The archive includes the playable game, 3D city, projection lighting, sound, source and a guide for the next creator’s AI.</p>
  <a class="button outline" href="/downloads/${first.slug}.zip" download>${download} Download project</a>
  ${links(first)}
  <p class="credit">${escapeHTML(first.credit)} <a href="/games/${first.slug}/game.json">Full credits</a></p>
 </div>
</section>
</main>
<footer class="bar"><a class="brand" href="/"><img src="/assets/seed.svg" width="32" height="32" alt="">Autopoiesis</a><nav><a href="/games.json">Catalog JSON</a><a href="/AGENTS.md">AGENTS.md</a><a href="${repo}">GitHub ${arrow}</a></nav></footer>
</body></html>`
}
export function player(g){
 const managed=g.slug==='baylight'
 return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover">
<title>${escapeHTML(g.title)} · Autopoiesis</title>
<meta property="og:image" content="${g.cover}"><meta property="og:description" content="${escapeHTML(g.description)}">
<meta name="description" content="${escapeHTML(g.description)}"><link rel="icon" href="/assets/seed.svg"><link rel="stylesheet" href="/assets/site.css"></head>
<body class="player"><iframe title="${escapeHTML(g.title)}" sandbox="allow-scripts${managed?' allow-popups allow-popups-to-escape-sandbox allow-downloads':''}" src="/frames/${g.slug}.html"></iframe><a href="/" class="return" aria-label="Return to Autopoiesis" title="Return to Autopoiesis"><img src="/assets/seed.svg" width="24" height="24" alt=""></a></body></html>`
}
