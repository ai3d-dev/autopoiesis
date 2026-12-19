# Baylight

Two bronze otters stand six metres apart. A photograph can close the distance. One photograph can bring their paws together. A second can change the tide.

## Play

Open [index.html](index.html) in a recent WebGL 2 browser. It includes the city, geometry, lighting, typography and audio. The puzzle works offline.

1. Drag the camera or use the arrow keys until the pearl halves meet. Click the shutter or press Space.
2. Rest the light over each sprout on the building. The first sprout chooses the tide.
3. Drag again to bring both pairs of buds together around the clock. Hold Shift or **Hold to peek** to see the tower without the branches. Release and take the second photograph.
4. Look around. Hold Space or **Hold to compare** to lower the lens. Press R to restart or M to mute. Choose another first sprout to see a different tide and change the seed in **Remix Baylight**.

The game remembers which tides you found while the page is open. Everything resets on reload.

## Make another game

Give your coding agent [the game notes](AGENTS.md) and the [Autopoiesis repository](https://github.com/ai3d-dev/autopoiesis). Use the repository’s contribution guide for a new game and choose a fresh game folder. The **Remix Baylight** dialog also offers a prompt for a separate World Never Ends 3D draft.

From this directory, use Node 24 and npm. Install dependencies once. You can then disconnect, edit and rebuild.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

The build verifies the pinned scene and browser runtime, then replaces `index.html`. The test plays the whole game offline with Chrome using mouse, keyboard and touch input. Set `BROWSER_PATH` to the path of a Chromium executable if Chrome is unavailable.

| File | What to change |
| --- | --- |
| [main.js](main.js) | Camera, perspective lock, inputs, clues, story beats and reveal |
| [otter.js](otter.js) | Sculpted guardians and the pearl at each model’s local origin |
| [light.js](light.js) | Projector, receiver masks, growing roots, light pulses and aiming |
| [tree.js](tree.js), [whale.js](whale.js), [estuary.js](estuary.js) | The tidal cypress, swimming whale, jellyfish, hanging flowers and drifting plankton |
| [sound.js](sound.js) | Synthesized tones, shutter clicks, lens movements and whale calls |
| [shell.html](shell.html), [style.css](style.css) | Interface, controls and remix prompts |
| [test.mjs](test.mjs) | Offline playthrough, reset, comparison and creator links |

## World and dependencies

The scene is [San Francisco • Ferry Building to Golden Gate](https://worldneverends.com/go/1,3?rev=edb277d6bf55faee8e2ca513f1fe712166a32ce5) by Yosun Chang with OpenAI Codex, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This adaptation adds a perspective puzzle, projection lighting, original sculptures, animated marine life, a tidal cypress and sound. The original recipe and its complete citation travel with the game.

- `vendor/sf.json.gz` contains the recipe, coordinate, revision and indexed geometry generated with Sculta 0.4.7. Decompress it with gzip to inspect the JSON. The geometric buffers use base64-encoded typed arrays.
- `vendor/player.mjs` is the compiled World Never Ends browser dependency. It assembles the precomputed scene, resolves anchors and computes projection masks. The imported Three.js version must match the game’s. The [public SDK guide](https://dev.worldneverends.com/llms.txt) explains how to inspect other worlds. A different building requires a new projection calibration, camera positions and tests.
- [NOTICES.txt](NOTICES.txt) includes the source credit and the Three.js, Manrope and IBM Plex Mono notices. Preserve the applicable credits, source links and notices in derivatives.
