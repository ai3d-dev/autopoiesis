// The build and the Worker share the same public asset list.
export const movie='/assets/pass-the-brush.mp4'
export const poster='/assets/pass-the-brush.jpg'
export const captions='/assets/pass-the-brush.vtt'
export const prideMovie='/assets/pride-lights.mp4'
export const pridePoster='/assets/pride-lights.jpg'
// This edit already has open captions. Offer the text separately for readers.
export const prideTranscript='/assets/pride-lights.txt'
export const demoFiles=new Map([
 [movie,'video/mp4'],[poster,'image/jpeg'],[captions,'text/vtt; charset=utf-8'],
 [prideMovie,'video/mp4'],[pridePoster,'image/jpeg'],[prideTranscript,'text/plain; charset=utf-8']
])

// Start with the agent’s original line. The viewer gets to decide how to
// answer, and can pass a new drawing to their own partner from Baylight.
const drawing=`title The cat who ate twelve o’clock
palette #3533ef #17fccc #ff4388
speed 0.85
ribbons 9 20
stars 14 75
cue The clock is one eye. Draw the other one. What is this cat plotting?
partner 7,21 -2,22 -10,27 -12,32 -10,38 -10,48 -9,53 -6,52 -1,46 7,47 15,46 22,53 24,52 24,44 24,38 26,32 23,26 14,22 7,21 7,27 4,29 7,30 10,29 7,27`
export const demoTurn='/frames/baylight.html#prompt=projection&turn='+btoa(
 String.fromCharCode(...new TextEncoder().encode(drawing))
).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
