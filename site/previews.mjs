// URL fragments never reach a link crawler. Give each film a public page
// with its own canonical URL, and keep social artwork separate from the
// game cover, offline download and video posters.
export const site='https://autopoiesis.worldneverends.com'
export const filmPages=new Map([
 ['pass-the-brush','/watch/pass-the-brush/'],
 ['pride-lights','/watch/pride-lights/']
])
export const previewImages=new Map([
 ['autopoiesis','/assets/share/autopoiesis.jpg'],
 ['baylight','/assets/share/baylight.jpg'],
 ['pass-the-brush','/assets/share/pass-the-brush.jpg'],
 ['pride-lights','/assets/share/pride-lights.jpg']
])

export const collection={
 title:'Autopoiesis · Can a game give birth to another?',
 description:'Find a gift in San Francisco. Turn its song into the first clue of a new game with your AI agent, then leave a gift for the next player.',
 alt:'Autopoiesis. Luminous branches form an iris around the Ferry Building clock. Can a game give birth to another?'
}
export const films={
 'pass-the-brush':{
  title:'Pass the Brush',
  description:'A player and an AI draw a winking cat in light on the Ferry Building. Watch the one-minute film, then draw the other eye yourself.',
  alt:'Pass the Brush. A mint cat winks at a glowing fish, with San Francisco’s Ferry Building clock for its other eye.'
 },
 'pride-lights':{
  title:'Pride Lights',
  description:'Ride the rainbow lights above Market Street. Watch three notes become a jellyfish’s song, then play your answer in Baylight.',
  alt:'Pride Lights. Rainbow trails race above Market Street toward the San Francisco skyline at dusk.'
 }
}
export const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')

export function metadata({path,title,description,image,alt,cover}){
 const url=site+path
 // Future games can use the actual cover without claiming the dimensions
 // of the four art-directed cards.
 const card=previewImages.get(image)
 const photo=escapeHTML(card?site+card:cover)
 const name=escapeHTML(title),summary=escapeHTML(description),text=escapeHTML(alt)
 return `<title>${name}</title>
<meta name="description" content="${summary}">
<meta name="theme-color" content="#071421">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="Autopoiesis">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${summary}">
<meta property="og:image" content="${photo}">
<meta property="og:image:type" content="image/jpeg">${card?`
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">`:''}
<meta property="og:image:alt" content="${text}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${name}">
<meta name="twitter:description" content="${summary}">
<meta name="twitter:image" content="${photo}">
<meta name="twitter:image:alt" content="${text}">`
}
