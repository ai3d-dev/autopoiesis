// Edit this file first. The starter handles rendering, picking and reset.
const place = {
  coord: '1,3',
  rev: 'edb277d6bf55faee8e2ca513f1fe712166a32ce5',
  view: 'Embarcadero'
}

const ferryView = place.coord === '1,3' && place.rev === 'edb277d6bf55faee8e2ca513f1fe712166a32ce5'
    && place.view === 'Embarcadero' && !place.variant

function begin({say, visit}) {
  say(ferryView ? 'Wake the clock. Tap its face or aim and press Enter.' :
    'Tap a surface or aim and press Enter.')
}

// Replace this exercise with the rule behind your own game.
function touch({hit, say, visit}) {
  if (!hit) return say('Open air. Try a solid surface.')
  if (!ferryView) return say('You found a surface. Try the same spot from another angle.')
  const [x,y,z] = hit.point // World coordinates in metres
  if (Math.hypot(x, y - 36.2, z) < 3.6) {
    return say('The clock wakes. Reset to try again.', true)
  }
  if (Math.abs(x) > 5 || Math.abs(z) > 8) return say('Look for the glowing circle on the tower.')
  say(y < 36.2 ? 'Higher, toward the light.' : 'Lower, toward the clock face.')
}
