const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const repo='https://github.com/ai3d-dev/autopoiesis'
const site='https://autopoiesis.worldneverends.com'
const icon=(path,view='0 0 24 24')=>`<svg viewBox="${view}" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
const arrow=icon('<path d="M6 18 18 6M6 6h12v12"/>')
const play=icon('<path d="M5 3.8a1.2 1.2 0 0 1 1.8-1L21 11a1.2 1.2 0 0 1 0 2L6.8 21.2a1.2 1.2 0 0 1-1.8-1Z" stroke="none" fill="currentColor"/>')
const download=icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>')
const star=icon('<path d="M10 4q.4 8 8 9-7.6.4-8 9Q9.6 13.4 2 13q7.6-1 8-9ZM19 2v6m-3-3h6"/>')
const copy=icon('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>')
function links(g) {
 return `<div class="links"><a href="${g.agent}">Agent file ${arrow}</a><a href="${g.source}">Source ${arrow}</a><a href="${g.download}" download>Offline game ${download}</a></div>`
}
export function home(catalog){
 const [first,...others]=catalog
 const title=escapeHTML(first.title)
 const description=escapeHTML(first.description)
 return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Autopoiesis · Magic Realism Games in GPT-6.3 Astra San Francisco</title>
<meta name="description" content="Play Baylight and make your own 3D game in San Francisco. Explore the agent files, source and playable archive from World Never Ends.">
<meta name="theme-color" content="#071421">
<link rel="canonical" href="${site}/">
<meta property="og:title" content="Autopoiesis · Magic realism games in San Francisco">
<meta property="og:description" content="${description}">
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
 <div class="intro">
  <div class="eyebrow"><b></b>San Francisco &nbsp; / &nbsp; Ferry Building</div>
  <h1>${title}</h1>
  <p>${description}</p>
  <div class="actions"><a class="button primary" href="/${first.slug}/">${play} Play ${title}</a><a class="button outline" href="#create">${star} Make a game</a></div>
 </div>
 <div class="footline"><span>Magic realism games in GPT-6.3 Astra San Francisco</span><a href="https://worldneverends.com/go/1,3?rev=${first.world.rev}">World Never Ends ${arrow}</a></div>
</section>
${others.length?`<section class="library"><span class="eyebrow">More games</span><div class="grid">${others.map(g=>`<article><a href="/${g.slug}/"><img src="/games/${g.slug}/cover.jpg" loading="lazy" alt=""><h3>${escapeHTML(g.title)}</h3></a><p>${escapeHTML(g.description)}</p>${links(g)}</article>`).join('')}</div></section>`:''}
<section id="create" class="create">
 <div class="pitch">
  <div class="eyebrow">${star} For creators</div>
  <h2>Leave a little<br>magic behind.</h2>
  <p>Each game comes with a playable copy, its source and a letter to the next creator’s AI. Give the prompt to Claude, ChatGPT or your coding agent to invent another game in San Francisco.</p>
  <a class="textlink" href="${repo}/blob/main/CONTRIBUTING.md">How to submit on GitHub ${arrow}</a>
 </div>
 <div class="prompt">
  <label for="prompt">A prompt for your agent</label>
  <textarea id="prompt" rows="8" spellcheck="false">Read ${site}/AGENTS.md and ${first.agent} for inspiration. Invent a new 3D game in San Francisco around one tactile object and an impossible connection to the living Bay. Use my connected World Never Ends tools if available. Build a complete offline game, test it and leave an AGENTS.md for the next creator. Show me the files and credits before publishing anything.</textarea>
  <div class="copyrow"><button class="button primary" id="copy">${copy} Copy prompt</button><span id="message" role="status"></span></div>
 </div>
</section>
<section class="archive">
 <div class="still"><img loading="lazy" src="/assets/keepers.jpg" alt="Two bronze sea otters hold the halves of a glowing pearl."></div>
 <div><div class="eyebrow">The game archive</div>
  <h2>Inside ${title}</h2>
  <p>See how a photograph brings two otters together across six metres, then try the same trick at the scale of a clock tower. The project includes the 3D city, projection masks generated at runtime, sound, source files and build instructions.</p>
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
<body class="player"><iframe title="${escapeHTML(g.title)}" sandbox="allow-scripts${managed?' allow-popups allow-popups-to-escape-sandbox':''}" src="/frames/${g.slug}.html"></iframe><a href="/" class="return" aria-label="Return to Autopoiesis" title="Return to Autopoiesis"><img src="/assets/seed.svg" width="24" height="24" alt=""></a></body></html>`
}
