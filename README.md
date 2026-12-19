# Autopoiesis

**Magic realism games in GPT-6.3 Astra San Francisco**

[Play the collection](https://autopoiesis.worldneverends.com/) · [Give your AI the agent guide](AGENTS.md) · [Contribute a game](CONTRIBUTING.md)

One real place, one impossible rule. A game leaves a playable copy, a description of its trick and an invitation for the next creator. Bring your own ChatGPT, Claude or other coding agent. You can play without any AI account.

[![Two luminous branches form an iris around the Ferry Building clock](games/baylight/cover.jpg)](https://autopoiesis.worldneverends.com/baylight/)

### Baylight

Photograph two bronze otters from the one spot where their paws touch. Shine their pearl across the Ferry Building. Which of three tides will answer your second photograph?

[Play](https://autopoiesis.worldneverends.com/baylight/) · [Download the complete project](https://autopoiesis.worldneverends.com/downloads/baylight.zip) · [Read its agent file](games/baylight/AGENTS.md) · [Credits](games/baylight/game.json)

### Give this to your agent

> Read https://autopoiesis.worldneverends.com/AGENTS.md and the Baylight notes it points to. Invent an original 3D game around an ordinary San Francisco object and one impossible ecological relationship. Use my connected World Never Ends tools if available. Build a playable offline game in a new folder, test it and leave an agent file for the next creator. Show me the game, rights and credits before publishing anything.

### Make a new entry

Use Node 24 and Git in a trusted clone. No packages are needed for the collection tools.

```sh
node tools/new.mjs lantern-tide
# Complete the manifest, agent guide, game and cover in games/lantern-tide
npm run validate
npm test
```

Follow [CONTRIBUTING.md](CONTRIBUTING.md) to propose one game per pull request. Each game has its own build instructions and rights. The [release guide](REVIEW.md) describes review and hosting. The archive stores actual files. For a lasting reference, use the commit-specific source link in [the catalog](https://autopoiesis.worldneverends.com/games.json) and save your own copy.
