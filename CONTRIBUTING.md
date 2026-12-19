# Contribute a game

Start with the [agent guide](AGENTS.md) and [Baylight example](games/baylight/AGENTS.md). A new game offers a gift and a prompt the next player can take to a fresh conversation. Build an original game or get permission for everything you adapt.

## Work privately

Use Node 24 and replace `your-slug` throughout with a fresh slug for your game or remix. For an approved update to an existing game, skip the generator and edit only that game’s directory.

1. Clone [ai3d-dev/autopoiesis](https://github.com/ai3d-dev/autopoiesis) locally from the current main branch. Work on a branch of your own.

   ```sh
   git clone https://github.com/ai3d-dev/autopoiesis.git
   cd autopoiesis
   git switch -c add-your-slug
   ```

2. For a new game, run `node tools/new.mjs your-slug` once. It creates `games/your-slug/` with a draft manifest and guide. Keep your online prototype separate. The [Ferry Building example](create/steps/offline.md) shows how to prepare an offline edition for the default scene.
3. Complete `game.json` and `AGENTS.md`. Include standalone `index.html`, `cover.jpg`, readable source, build instructions and notices. Record the incoming gift, its origin, how the player uses it and what the ending passes on. Credit earlier work. Use the source game’s full Git commit for a derivative’s `parent.rev`. The 3D scene has its own `world.rev`.
4. Open the game in a fresh browser with networking disabled. Play a miss, a win and a reset. Check the outgoing prompt with a fresh agent. Run the following from the repository root and review every staged file for rights and privacy. Keep personal history, credentials, dependency folders and private drafts out of every commit.

   ```sh
   npm run validate
   npm test
   git add -- games/your-slug
   git diff --cached --stat
   git diff --cached
   ```

## Preview the collection locally

The site builds from committed files. Once the staged changes contain only your game, make a **local** commit and preview it in the same sandbox as a published game.

```sh
git commit -m "Add your-slug"
npm run build
npx wrangler dev --local --ip 127.0.0.1 --port 8787
```

Open `http://127.0.0.1:8787/your-slug/` with your actual slug. Check the first action, ending, copyable gift and replay in the frame. Stop the preview with Ctrl+C. If you change a file, repeat the checks, commit locally and rebuild. Keep third-party code out of the host page.

## Share only after approval

1. Show the creator the files and branch history you intend to share, test evidence, public name, AI credits, rights, lineage and destination. Explain that the fork, branch and commit history will be public. Obtain approval for the exact files, hosting, downloads and GitHub archival.
2. After approval, fork the repository on GitHub, push the reviewed branch to your fork and [open one pull request](https://github.com/ai3d-dev/autopoiesis/compare) against main. Include the tested controls and ending, screenshots, pinned world, sources, public credits, reuse terms and permission to archive and serve the game. For an update include the prior commit and evidence of approval.
3. A maintainer reviews the actual game and files. After merge, save the full Git commit link to your game directory and a local copy. A later release adds the play link, archive and agent guide to the collection.

Authors retain their rights. Confirm permission for reused assets and renderers separately. If you made a new World Never Ends world, [Atlas submission](https://github.com/ai3d-dev/worldneverends#inherit-and-submit-a-world) is a separate process. Never submit private studio data.
