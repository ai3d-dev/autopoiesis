# Baylight

Two bronze otters stand six metres apart. A photograph can bring their paws together. A second opens a way into the Lantern Lagoon.

## Play

Open [index.html](index.html) in a recent WebGL 2 browser. Both worlds and their sound are built in. The entire game works offline.

1. Drag the camera or use the arrow keys until the pearl halves meet. Click the shutter or press Space.
2. Rest the light over each sprout on the building. The first sprout chooses the tide.
3. Drag again to bring both pairs of buds together around the clock. Hold Shift or **Hold to peek** to see the tower without the branches. Release and take the second photograph.
4. Hold Space or **Hold to compare** to lower the lens. Choose **Enter the tree** or press Enter.
5. Watch the three hanging lanterns light up. Repeat the tune by tapping them or pressing 1, 2 and 3 in the order you saw. Count the pearls on each lantern if you’re playing muted.
6. Hold the lotus or press and hold Space to wind it open. Drag to turn the keepsake. Choose **Explore** to look around by dragging and fly by scrolling or using the arrows.

Press M to mute or R to restart. Try a different first sprout to see another tide and change the seed in **Remix**. The game remembers the tides you’ve seen until you reload.

## Paint the Ferry Building

[Draw with light](https://autopoiesis.worldneverends.com/frames/baylight.html#projection) or choose **Paint the Ferry Building** in Help at the start. Try drawing the other wing. Or turn it into something I never imagined. The gold stroke is yours. Mint belongs to your partner. Cross their stroke for a chord and a wave of light on the stone.

1. **Drag** with a finger or mouse. Your height on the tower changes the pitch. A comet follows each line you leave behind. With reduced motion enabled, choose **Play** for animation. Preview a change by typing “ocean stars” or “slow fire”. **Keep** sets it and **Undo** takes back your last change.
2. **Pass the brush**. In a chat that supports the embedded World Never Ends app, review the drawing and choose whether to send it. A standalone copy gives you a self-contained invitation to paste into your chat. To start with your own partner’s unfinished drawing, ask “Draw with me on Baylight using World Never Ends projection art.”
3. See what your partner makes of your stroke. Their reply opens a fresh drawing with your lines still in place. Without the tool, put the score they send in **Edit score** and choose **Project**. The drawing holds four lines at a time, so the newest strokes gradually take the place of older ones. There is no shared server session. Anyone with a link can see that version of the work.

**Duet** takes the pattern and the shape of your latest stroke into a musical gift. From a duet invitation choose **Turn this gift into projection art** to bring the tune back to the waterfront. **Back** keeps your gift intact.

## Play a duet

Choose **Play a duet** at the lotus, **Jump to a duet** in Help or [start with an amber goldfish](https://autopoiesis.worldneverends.com/frames/baylight.html#duet=SUN-02-232). With World Never Ends connected, ask “Play a Baylight duet with me. My gift is SUN-02-232.” Answer in chat, then open the music your partner sends. In an embedded game, **Review in chat** shows exactly what you can send back. A standalone link carries the score but has no connection back to chat. Share the new gift code or copy the next invitation to continue. Anyone with a link can read its score.

For manual play, copy the invitation into your AI chat. Answer your partner’s opening challenge in the same chat. They’ll send music starting with the gift code. Paste that message into Baylight and choose **Play music**. If the story continues without any music, open the reminder below the button and copy it into your chat. A friend can write it too. Choose **Play with the tree** for an offline round.

1. Watch the three notes. Answer each with a higher (+), lower (−) or unchanged (=) note. Wrap around between 1 and 3. A miss leaves earlier answers intact.
2. Try different final notes with the lanterns, keys 1–3 or the three choices. Each calls a different creature into the 3D waterfront. **Keep this ending** or Enter commits the choice. Can you bring all three tides together in three consecutive turns?
3. Check your partner’s prediction at the lotus. **Play on** uses the new tune and the rule you chose. **Tell my partner** or **New verse** lets you choose the next kind of turn and bring back one detail. You decide what to send back.
4. To continue elsewhere, copy **Pass on our duet** before leaving the tree. Paste those four lines into another duet. They carry the current gift, choices, rules and stories. The session’s prediction and recent choices stay behind.

## Pass a keepsake to a friend

Choose **Leave a gift**, pick a creature, an enamel finish and three notes, then select **Seal & share**. Send the short code. The hosted edition also provides a link. A friend with an offline copy can open **?**, enter the code and select **Use code**. The gift travels in the code itself. There’s no account, shared inbox or server save.

## Make another game

Choose **Remix Baylight** in Help, **Remix** after the photograph or **Make a game** at the lotus or **Invite your agent** while designing a gift. The prompt carries your tide or the creature, enamel, melody and code of your gift. Choose a rule with your agent and play a small version together. A player’s choice in the next game can change the last note of the gift and send it back to Baylight.

1. Start with **Discover** and copy the prompt to your AI. If the browser selects the text, use Copy on the selection.
2. If your agent cannot open links, attach the [starter ZIP](https://autopoiesis.worldneverends.com/create/baylight-create.zip). The starter includes the 3D waterfront, a saved scene and measured points for offline work. Baylight itself plays offline.
3. Each verified step leaves a working copy and a short NEXT.md. To change agents, bring those files and select the next step under **Start or resume**. The final step covers a separate offline game and a new gift.

The [first step](https://autopoiesis.worldneverends.com/create/START.md) and [game notes](AGENTS.md) explain the handoff. Keep new work in its own folder. The optional 3D keepsake prompt asks a connected World Never Ends agent to save a private draft. Baylight never sends your gift automatically.

From this directory, use Node 24 and npm. Install dependencies once. You can then disconnect, edit and rebuild.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

The build verifies both scenes and their browser runtimes, then replaces `index.html`. The test plays the game offline with Chrome using mouse, keyboard and touch input. Set `BROWSER_PATH` to the path of a Chromium executable if Chrome is unavailable.

| File | What to change |
| --- | --- |
| [main.js](main.js) | Camera, perspective lock, inputs, clues, story beats and reveal |
| [otter.js](otter.js), [chisel.js](chisel.js) | Two bronze keepers with different poses, sculpted along cross sections from rump to muzzle |
| [bronze.js](bronze.js), [plinth.js](plinth.js) | Chased bronze, opalescent pearl halves, breaking waves and stone piers with gold kelp |
| [waterfront.js](waterfront.js) | Opening photograph’s clock lights, illuminated windows, and wet pavement |
| [projection.js](projection.js), [projection-play.js](projection-play.js), [projection-art.js](projection-art.js) | Light score, local replies and projected shader patterns |
| [light-ink.js](light-ink.js), [light-brush.js](light-brush.js), [light-score.js](light-score.js) | Calligraphic strokes, contact between the two hands and a portable drawing |
| [app-turn.js](app-turn.js) | Plain-text turns and deliberate returns to a host widget |
| [light.js](light.js) | Projector, receiver masks, growing roots, light pulses and aiming |
| [tree.js](tree.js), [whale.js](whale.js), [estuary.js](estuary.js) | The rigid landing of the lagoon tree, swimming whale, jellyfish, hanging flowers and drifting plankton |
| [lagoon.js](lagoon.js), [lanterns.js](lanterns.js) | Lagoon journey, suspended lanterns, melody and gift codes |
| [keepsake.js](keepsake.js) | Articulated lotus, enamel finishes and miniature sea creatures |
| [moonlight.js](moonlight.js), [atmosphere.js](atmosphere.js), [skin.js](skin.js) | Mist, light shafts and surface detail |
| [sound.js](sound.js) | Shutter clicks, waterfront ambience, whale calls and lantern notes |
| [shell.html](shell.html), [style.css](style.css) | Interface and controls |
| [remix.js](remix.js) | Seven prompts for a tide or gift, with links to the starter |
| [test.mjs](test.mjs) | Offline playthrough, reset, comparison and creator links |

## World and dependencies

The waterfront comes from [San Francisco • Ferry Building to Golden Gate](https://worldneverends.com/go/1,3?rev=edb277d6bf55faee8e2ca513f1fe712166a32ce5) by Yosun Chang with OpenAI Codex, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This adaptation adds projection lighting, sculptures, animated marine life, the lantern tree and sound. The second world adapts the procedural artwork *Hometree • The Lantern Lagoon*. See [game.json](game.json) for credits.

- `vendor/sf.json.gz` contains the recipe, coordinate, revision and indexed geometry generated with Sculta 0.4.7. Decompress it with gzip to inspect the JSON. The geometric buffers use base64-encoded typed arrays.
- `vendor/player.mjs` is the compiled World Never Ends browser dependency. It assembles the precomputed scene, resolves anchors and computes projection masks. The imported Three.js version must match the game’s. The [public SDK guide](https://dev.worldneverends.com/llms.txt) explains how to inspect other worlds. A different building requires a new projection calibration, camera positions and tests.
- `vendor/lagoon.json.gz` contains compiled geometry, materials, lighting and camera views. Its separate World Never Ends renderer, `vendor/lagoon-player.mjs`, handles the water while the waterfront keeps its original projection calibration.
- [NOTICES.txt](NOTICES.txt) includes the source credit and the Three.js, Manrope and IBM Plex Mono notices. Preserve the applicable credits, source links and notices in derivatives.
