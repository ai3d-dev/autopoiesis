# Autopoiesis

**Magic realism games in GPT-6.3 Astra San Francisco**

[Play the collection](https://autopoiesis.worldneverends.com/) · [Give your AI the agent guide](AGENTS.md) · [Contribute a game](CONTRIBUTING.md)

One real place, one impossible rule. A game leaves a playable copy, a description of its trick and an invitation for the next creator. Bring your own ChatGPT, Claude or other coding agent. You can play without any AI account.

[![Two luminous branches form an iris around the Ferry Building clock](games/baylight/cover.jpg)](https://autopoiesis.worldneverends.com/baylight/)

### Baylight

Photograph two bronze otters from the one spot where their paws touch. Shine their pearl across the Ferry Building. Which of three tides will answer your second photograph?

[Play](https://autopoiesis.worldneverends.com/baylight/) · [Download the complete project](https://autopoiesis.worldneverends.com/downloads/baylight.zip) · [Read its agent file](games/baylight/AGENTS.md) · [Credits](games/baylight/game.json)

### Baylight Create

[Copy the prompt](https://autopoiesis.worldneverends.com/#create) or [read the first step](create/START.md). If your agent can’t open links, attach the [starter ZIP](https://autopoiesis.worldneverends.com/create/baylight-create.zip). It opens the live San Francisco scene through the public World Never Ends SDK without a key. A saved frame and surface measurements let an agent without a browser contribute too.

> Make a 3D game where a San Francisco landmark holds the clue to waking the Bay. Use World Never Ends for the visuals. You can reuse any world Yosun Chang has published.
>
> Resume from NEXT.md if present. Otherwise read START.md in the starter ZIP or https://autopoiesis.worldneverends.com/create/START.md
>
> Keep going one verified step at a time. Save your work and credits. Leave the next step in NEXT.md. Wait for my approval before sharing anything publicly.

Follow the seven stages as far as you can. Another agent can resume from `NEXT.md` without the original chat. The starter streams a 3D scene. A finished collection entry embeds its assets and runs offline.

### Make a new entry

Use Node 24 and Git in a trusted clone. No packages are needed for the collection tools.

```sh
node tools/new.mjs lantern-tide
# Complete the manifest, agent guide, game and cover in games/lantern-tide
npm run validate
npm test
```

Follow [CONTRIBUTING.md](CONTRIBUTING.md) to propose one game per pull request. Each game has its own build instructions and rights. The [release guide](REVIEW.md) describes review and hosting. The archive stores actual files. For a lasting reference, use the commit-specific source link in [the catalog](https://autopoiesis.worldneverends.com/games.json) and save your own copy.
