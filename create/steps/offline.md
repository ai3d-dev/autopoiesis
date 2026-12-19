# Build the waterfront offline

Run this example before choosing effects for your game. It uses the real 3D San Francisco scene, including the Ferry Building clock. The live and offline editions use the same [game.js](../game.js) for the puzzle. Only the loader and controls change.

## Try it without the internet

1. Unpack the [starter ZIP](https://autopoiesis.worldneverends.com/create/baylight-create.zip) in a new folder. If you already have a prototype, keep your edited files and use the matching starter version. You can also start in `create/` in a local clone of the collection.
2. In the directory containing [build.mjs](../build.mjs), run the following with Node 24. No package install, API key, server or connection is needed.

   ```sh
   node build.mjs
   ```

3. Disconnect, then open **dist/index.html** in a new WebGL 2 browser session. Look for **Offline**. The top-level `index.html` is the online prototype. Opening that file directly shows the saved image.
4. Drag to change the 3D view, then reset. Tap open sky to miss. Tap the tower below the clock for a hint. Tap the left half of the clock for a compass, then reset and tap the right half for a bell. Open each gift and copy its prompt. A restricted browser may select the text for manual copying. Check that the two prompts differ.
5. Reset and try the arrow keys and Enter. Test touch in portrait. Check that the game makes no external requests during play. If a connection is needed, record the dependency in NEXT.md and keep the build marked as a prototype.

## Adapt it

Edit `begin` and `touch` in [game.js](../game.js). Call `say(text, true)` on a win, then `offerGift(name, prompt)` with the actual choice the player made. Run `node build.mjs` after each change. It replaces only the generated `dist/index.html`. If the build fails, an older copy may remain.

- The packed scene is [1,3 at edb277d](https://worldneverends.com/go/1,3?rev=edb277d6bf55faee8e2ca513f1fe712166a32ce5). Keep `const place` in JSON syntax. Other named views of this exact base scene work, including `Pier14` and `TelegraphHill`. Measure new points and replace the clock rule when switching views.
- The [adapter](../offline.js) supports the starter’s taps, camera rotation, reset, pose, point anchors and feedback. It does not implement the full online SDK. Test extra effects in both editions. Embed any additional playable assets. The packer includes the provided scene, player, notices and scripts. It does not fetch other files or bundle arbitrary imports.
- A different revision, variant or world needs its own geometry, permitted runtime and tests. The [public recovery tool](https://github.com/ai3d-dev/worldneverends#recover-a-published-revision) can reconstruct published geometry. It does not produce a playable HTML file. Keep the original scene if packaging is blocked.

## Save the source with the game

Follow [Summit](summit.md) and the [submission guide](https://autopoiesis.worldneverends.com/CONTRIBUTING.md). In your new game folder, use the built `dist/index.html` as `index.html`. Under `source/`, include your edited starter, `vendor/`, [CREDITS.md](../CREDITS.md) and any new assets or notices. Omit `dist/`, private work notes and chat history. Give the rebuild command in the game’s AGENTS.md. Test the final file in the collection preview too.

Keep the World Never Ends credit and notices for the compiled waterfront player and the separate scene and Three.js credits. The finished HTML must be at most 12 MiB. The complete game directory must fit within 24 MiB and 96 files.
