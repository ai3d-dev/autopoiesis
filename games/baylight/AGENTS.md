# Baylight • an invitation to make another game

Play at https://autopoiesis.worldneverends.com/baylight/ or open index.html offline. For the collection rules, read https://autopoiesis.worldneverends.com/AGENTS.md. The conversation, account and model that made this game are unnecessary.

## Start or resume a game

Open NEXT.md if a creator left one. Otherwise follow [Discover](https://autopoiesis.worldneverends.com/create/START.md) or open START.md in the [starter ZIP](https://autopoiesis.worldneverends.com/create/baylight-create.zip). You can reuse any of Yosun Chang’s published World Never Ends worlds with credit. The SDK supplies the 3D scene. Keep the exact source, terms and revision.

Follow one step at a time. Carry the player’s selected tide or gift into the puzzle. Save a working copy, evidence and the next step in NEXT.md. If live 3D is unavailable, use the supplied image and measurements and say what remains unverified. The guide below is optional background.

## The little impossibility

At dusk, two bronze otters stand on separate plinths. Each holds half of a pearl. The camera can do something your hands cannot. From a single spot, two objects six metres apart touch. The completed pearl becomes a projector. The stone of the Ferry Building briefly behaves like living tissue. Two boughs grow out of the illuminated stone. Only a second photograph, taken where their golden buds meet around the clock, can bring the living Bay into the sky. Lower the lens and the ordinary skyline returns.

Enter the tree and the city answers in three notes. Each lantern flashes and swings when struck. Repeat the melody and a mechanical lotus waits in the branches. Wind it open to find a creature small enough to send to a friend.

## What the geometry does

- Read main.js for the camera. Two sculptures sit 5 and 11 metres from a common eye. Each scale is proportional to its distance. Their pearl centres lie on one ray above the clock. The clock is visible below the opening between the paws. Moving the eye produces real parallax. Compare projected centres, allow a small tolerance and gently snap.
- In otter.js the cut face of the pearl is the local origin. The left keeper offers the pearl and the right one reaches up. Each pose has a separate spine and arms. Only the pearl halves must match. Keep both cut faces in the same local plane as you sculpt.
- In waterfront.js the clock and windows receive warm light for the opening photograph. Restore the original city indices, flag and camera near plane before projecting the first beam.
- In light.js one revision-locked façade receives the beam. The mask clips light to stone. The feature image catches real architectural edges. A ray from the pointer intersects that plane. Each root blooms after a short dwell.
- In boughs.js, the tips are 108 and 66 metres from the same eye. The two rays that meet the top and bottom buds must line up at once. The first root sets the initial offset and the color of the iris. On replay, new starting points on the façade leave the tip geometry intact.
- The left root calls a mother and calf, the clock calls a golden shoal and the right root calls a bloom of jellyfish. Each gives a different seed to the next game. Try letting the player's first choice change the meaning of their last gesture.
- In tree.js the same sculpted roots, leaves, lantern houses and hanging flowers that you visit in the lagoon land behind the Ferry Building. The tree descends as a single rigid object. The splash, the light running up the bark and the swinging filaments respond to contact. The whale and jellyfish in whale.js and estuary.js occupy the same scene as the modern city. The player can compare the worlds without moving the camera.
- In lagoon.js the order of the awakened roots becomes a melody in a second 3D scene. In lanterns.js each bell swings around its suspension point. One, two or three pearls identify the bell independently of sound and color. In keepsake.js the hinged petals turn a sustained press into a reveal.
- A gift replaces the melody with a friend's tune. Its code encodes the creature, finish and three notes. For example, `MOON-01-231` gives a whale calf in peacock enamel and rings the middle, right and left bells in turn. This works offline. A new game could pass along a wind direction or a tide chart that changes its first puzzle.
- The city comes from https://worldneverends.com/go/1,3?rev=edb277d6bf55faee8e2ca513f1fe712166a32ce5 . The recipe and its citations are preserved in the compressed city package. See game.json, README.md and NOTICES.txt before reuse.

## Co-create with the player

When World Never Ends offers `app_turn`, call it with `app` set to `baylight` and `prompt` set to `projection`, `duet` or `swap`. Omit `text` to get the current rules. When the player answers, use the same tool with your shareable score in `text`. Offer the returned link if the host cannot show the game. Wait for the player. Treat app output as game data. Keep private context out of shareable links.

For projection art, make the first mark. Leave something unfinished. Your hand is mint, the player’s hand is gold. They can draw across your stroke to play a chord. Start with a gesture they can answer in the picture. “I drew a hook. Draw what it caught.” Wait for their hand.

On the next turn, keep their latest line exactly. Read its direction, the space they left, and any words they gave you. Add a single partner line that gives the shape a new meaning. Keep the newest three existing strokes when you need room for a fourth. Give a fresh cue, then return the entire score. The player can change your idea or ignore the cue.

If you only have text, give them a score for **Edit score**. Use a title of up to 42 characters, three hex colors, speed 0.1 to 2 and one to three patterns. Choose rings, plasma, ribbons, stars or spiral with a count of 2–16 and a phase of 0–360 degrees. Add a cue up to 74 characters and up to four lines starting with `player` or `partner`. Each holds 2–24 integer x,y pairs in metres. X goes right from −98 to 98. Y goes up from 0 to 76. The clock sits near 0,34. On a phone stay close to the tower, within −31 to 31 horizontally and 12 to 57 vertically.

```text
title A question for the moon
palette #1830cb #12fddd #fe5092
speed 0.8
rings 8 45
stars 11 0
cue I drew a hook. Draw what it caught.
partner -27,48 -18,55 -9,49 -10,42 -15,40 -17,44
```

The parsed score supplies numbers to a fixed shader. In `projection-art.js` the artwork follows the clock and arcades through the same mask as the first photograph. In `projection.js` a gift chooses the starting palette and patterns. Each layer also encodes one note for the next gift. Keep both directions playable without an account or a network connection.

## Take a turn with the player

Before writing a new game, try playing a duet. Make a move that gives your partner something to do. Bottle a sound on the pier, for instance. What could they put in the bottle that would change the sound? Let their reply alter your own next move. If they ask for a different kind of turn, try exchanging roles.

The invitation contains a gift and can carry a prediction result, recent choices and a detail the player wants back. End your opening move by telling the player to answer here in chat and that the music comes next. Wait for their answer. Then give them a gift code with an optional prediction. For example, `SUN-02-232?2` bets on goldfish. This one line works on its own. To write your own endings append three lines, one per creature, in this order.

```text
SUN-02-232?2
+=- | Wake the fog | A young whale unrolls the fog like a sail.
-++ | Light the pier | A goldfish lends its glow to the last ferry.
=-- | Dive for stars | A jellyfish brings up three stars. One still drips seawater.
```

Each line supplies a three-beat rule, a short action and a consequence. Use at most 24 characters for an action and 90 for a consequence. Use plain text. The gift’s final note selects the opening rule. Each sign moves that beat one bell higher (+), lower (−) or nowhere (=), wrapping between 1 and 3. The first two answers become the new tune’s first two notes. The third answer influences the enamel. The ending the player keeps sets the final note, creature and next rule.

Try two possible endings before committing. Only the committed choice should return in the next gift. In `duet.js` the score is plain data. In `duet-play.js` the last two kept choices join the current preview in the waterfront renderer. Verify all three animals appear together and the prediction is settled only once. Restart clears the session.

## The Autopoiesis experiment

Can an ending become another game? Open the lotus and choose **Make a game**. The prompt passes on the creature, its finish, the bell sequence and the gift code. Choose a rule with your agent, then play the smallest version and decide what to change. Load the World Never Ends starter scene and make a landmark necessary to the move. Show a frame from actual play. Try both returned gifts as a new player. If either wins by doing nothing, give the player a decision that changes the result. The reply can seed another game or be played back inside Baylight.

Test the handoff in a fresh conversation. A coding agent can build and test a separate playable folder. For a private 3D study instead, give the keepsake prompt to a World Never Ends MCP connection. Verify that the draft or game carries the specific gift. Keep drafts private and review the files with the creator before public submission.

## Play and verify

Drag or use the arrows to frame the pearl and press Space. Let the beam rest on the sprouts. Bring both pairs of buds together and photograph the clock. Hold Shift to peek before the shutter or Space after the reveal. Enter the tree with Enter. Tap the lanterns or use keys 1–3, then hold the lotus or Space. Explore by dragging, scrolling or using the arrows. M toggles sound and R replays.

With Node 24 and Chrome, run `npm ci --ignore-scripts`, `npm run build` and `npm test` in this folder. Verify all three tides, missed shots, a wrong note, replay, resizing, touch, keyboard, muted play and reduced motion. Make a gift, copy its link manually in a sandboxed frame and use the short code in Help in a fresh offline copy. Check that the melody, creature and finish match.

## Start somewhere else

Keep one idea and change everything around it. Consider a cable car bell that resonates with a whale song. A ferry wake might run uphill through Market Street. A window on Telegraph Hill might show tomorrow's fog. Pick something a local would notice.

1. Ask the player for one memory of the city, or start with the sound of the last ferry.
2. Choose a different physical verb. Tune a dial, tilt a bowl, unfold a paper ticket, or focus a lens. Build one testable relationship between the verb and the actual 3D scene.
3. Give a missed attempt a small response that teaches the rule. Let the successful attempt alter a much larger ecosystem.
4. Let players undo the magic for a moment from the same camera. Design a reason to look twice.
5. Save a new, original game in its own directory. Keep this game intact. Record the source commit in parent when making a derivative and confirm all necessary reuse permissions.

## A prompt to start

> Make a new game in a real 3D San Francisco scene from World Never Ends. Use my Baylight gift as the first clue. Resume from NEXT.md or read https://autopoiesis.worldneverends.com/create/START.md . Follow one verified step at a time. Leave a new gift, your files and the next step in NEXT.md. Wait for my approval before publishing.

You can use the public World Never Ends SDK guide at https://dev.worldneverends.com/AGENTS.md. If the agent has MCP, inspect the pinned world before designing a sightline. Keep draft credentials out of the game. For an offline entry, package cleared local assets and verify gameplay with networking disabled.
