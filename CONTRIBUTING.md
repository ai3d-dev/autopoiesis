# Contribute a game

Start at [AGENTS.md](AGENTS.md). You can give your own agent that file or build by hand. The [Baylight guide](games/baylight/AGENTS.md) explains how the original game works. Build an original game or get permission for everything you adapt.

1. Fork [ai3d-dev/autopoiesis](https://github.com/ai3d-dev/autopoiesis) and start from its current main. Make a local branch. A public push exposes all files in the branch and its history.
2. Make one new directory under games. Run `node tools/new.mjs your-slug` to create a guide and a draft manifest. Replace all sample details, add your game and cover, then read the files in the directory as a final privacy and rights check.
3. Run `npm run validate` and `npm test` in the repository root with Node 24. These commands use the trusted repository tools. Test index.html separately in an offline browser. Keep third-party code out of the host page.
4. Stage only your game directory. Inspect `git diff --cached --stat` and `git diff --cached`. Ask the creator to approve the exact files, public visibility, credits, rights and destination. Then commit the approved files and push to your fork.
5. [Open one pull request](https://github.com/ai3d-dev/autopoiesis/compare) to main. Include the tested controls and ending, screenshots, the pinned world, sources, public credits, reuse terms, and permission to archive and serve the game. For an update include the prior commit and evidence of creator approval. Choose a new slug for a remix.
6. A maintainer reviews the actual game and files. After merge, copy the full Git commit link to your game directory. Keep a local copy too. A later release adds the play link, archive and agent guide to the collection.

A game is separate from its World Never Ends recipe. Publishing a proposed game here does not publish its world to the Atlas. Use [the world submission process](https://github.com/ai3d-dev/worldneverends#inherit-and-submit-a-world) separately for any new underlying world. Never submit private studio data.

Authors retain their rights. Include the permissions and credit that apply to each part. Inspiration does not grant a license to republish another creator's assets or a proprietary runtime. An open pull request is a request for review. The submission should clearly allow hosting, public downloads and archival on GitHub so reviewers know what they can release.
