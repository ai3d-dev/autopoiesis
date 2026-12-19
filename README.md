# Autopoiesis

**Magic realism games in GPT-6.3 Astra San Francisco**

[Play the collection](https://autopoiesis.worldneverends.com/) · [Give your AI the agent guide](AGENTS.md) · [Contribute a game](CONTRIBUTING.md)

**Can a game give birth to another?** Play in a browser without an AI account. Find a gift, make it the first clue of a new 3D mystery, then leave a different gift and prompt a stranger can use to make the next game.

[![Two luminous branches form an iris around the Ferry Building clock](games/baylight/cover.jpg)](https://autopoiesis.worldneverends.com/baylight/)

### Baylight

Photograph two bronze otters from the one spot where their paws touch. Shine their pearl across the Ferry Building. Which of three tides will answer your second photograph?

[Play](https://autopoiesis.worldneverends.com/baylight/) · [Download the complete project](https://autopoiesis.worldneverends.com/downloads/baylight.zip) · [Read its agent file](games/baylight/AGENTS.md) · [Credits](games/baylight/game.json)

### Baylight Create

**With a gift**, open the lotus in Baylight. Choose **Make a game** and **Copy game prompt**. Paste that prompt into your coding agent. It includes your creature, its finish, the song and the gift code.

**Without a gift**, [copy the starter prompt](https://autopoiesis.worldneverends.com/#create) or [read the first step](create/START.md). Attach the [starter ZIP](https://autopoiesis.worldneverends.com/create/baylight-create.zip) if your agent can’t open links. Plan in chat or use an agent with file and browser access to build and test.

> Make a short 3D mystery in San Francisco with World Never Ends. Hide a clue in a landmark. If I supply a gift, keep its details and make it the first clue. Otherwise invent one.
>
> End with a new gift and a prompt the next player can copy. Test whether a fresh agent can use that prompt alone to start another game.
>
> If we’re continuing this game, read its NEXT.md. Otherwise start with START.md in the starter ZIP or https://autopoiesis.worldneverends.com/create/START.md
>
> Verify one step at a time. Save the files and credits. Record progress and the next step in NEXT.md. Show me a playable prototype, then test a separate offline build. Wait for my approval before sharing anything publicly.

Follow the seven stages as far as you can. Use `NEXT.md` to resume this project. Give players a separate prompt to start another one. The starter streams the city online. From the unpacked starter, run `node build.mjs` with Node 24 to package the [offline waterfront example](create/steps/offline.md) at `dist/index.html`. No install or network access is needed for that build.

### Make a new entry

Use Node 24 and Git in a trusted local clone. Work on a new branch. No packages are needed for the collection tools.

```sh
node tools/new.mjs lantern-tide
# Complete the manifest, agent guide, game and cover in games/lantern-tide
npm run validate
npm test
```

Follow [CONTRIBUTING.md](CONTRIBUTING.md) to propose one game per pull request. Each game has its own build instructions and rights. The [release guide](REVIEW.md) describes review and hosting. The archive stores actual files. For a lasting reference, use the commit-specific source link in [the catalog](https://autopoiesis.worldneverends.com/games.json) and save your own copy.
