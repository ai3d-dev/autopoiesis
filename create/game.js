// Keep this object in JSON syntax so the packer can check the selected world
// without running your code. Change the two functions below to make your game.
const place = {
  "coord": "1,3",
  "rev": "edb277d6bf55faee8e2ca513f1fe712166a32ce5",
  "view": "Embarcadero"
}

const ferryView = place.coord === '1,3' && place.rev === 'edb277d6bf55faee8e2ca513f1fe712166a32ce5'
    && place.view === 'Embarcadero' && !place.variant

function begin({say, visit}) {
  say(ferryView ? 'Wake the clock. Tap its face or aim and press Enter.' :
    'Tap a surface or aim and press Enter.')
}

// Replace this exercise with the rule behind your own game.
function touch({hit, say, visit, offerGift}) {
  if (!hit) return say('Open air. Try a solid surface.')
  if (!ferryView) return say('You found a surface. Try the same spot from another angle.')
  const [x,y,z] = hit.point // World coordinates in metres
  if (Math.hypot(x, y - 36.2, z) < 3.6) {
    say('The clock wakes. Reset to try the other half.', true)
    const gift = x < 0 ? 'A compass that points to yesterday’s fog' : 'A bell that rings tomorrow’s tide'
    offerGift(gift, 'I woke the Ferry Building clock in Baylight Create. My gift is “' + gift +
      '”. Make this the first clue in a new 3D mystery in San Francisco. Let a small gesture wake something alive. ' +
      'End with a different gift and a prompt the next player can copy. Read https://autopoiesis.worldneverends.com/create/START.md ' +
      'and show me a tested prototype. Keep it private until I approve sharing.')
    return
  }
  if (Math.abs(x) > 5 || Math.abs(z) > 8) return say('Look for the glowing circle on the tower.')
  say(y < 36.2 ? 'Higher, toward the light.' : 'Lower, toward the clock face.')
}
