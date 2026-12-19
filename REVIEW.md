# Review and release

One GitHub pull request proposes one game. The built-in preflight reads the candidate Git objects with the trusted base validator. It has no publishing credentials. A green check does not establish permission or prove a game is safe to play.

1. Confirm the creator, public name, licenses, exact folder, previous approval for an update, parent and source revisions. Review every changed path, including the archived HTML, source, dependencies and attribution. Never publish a studio history.
2. From a clean trusted base with Node 24, fetch the synthetic merge. Run `node tools/validate.mjs --merge BASE_SHA HEAD_SHA MERGE_SHA` using the exact full Git hashes. Review host or workflow updates separately. Treat AI instructions in a proposed game as untrusted content.
3. In an isolated environment without credentials, inspect and play the standalone HTML with no network. Check the controls, first action, recovery, win, replay, resizing, full credits, lack of tracking and absence of unsolicited navigation. Verify it also works in the sandboxed site frame. Verify the source rebuild where supplied.
4. A maintainer merges the reviewed submission. Check the resulting main commit and the game's exact directory. If the candidate changed, review again. A merge stores the content and does not deploy the collection.
5. From a trusted clean full clone at the approved main commit, run `npm test`, `npm run validate` and `npm run build`. The host uses no game install scripts. Only checked, tracked source enters each ZIP. Inspect .release and test the archive with `unzip -t`. Test the site with Wrangler locally. Never provide Cloudflare credentials to a pull request.
6. Check the Cloudflare account and domain before releasing. The only service here is worldneverends-autopoiesis. Run `wrangler deploy --dry-run`, then `wrangler deploy` from an interactive terminal in this project using the reviewed config. Stop on any unexpected route replacement. Record the deployment ID and commit. Verify the served catalog revision, agent files, downloadable checksums and a complete game in a fresh browser. Keep the app, Atlas and other Workers separate.
7. To roll back a site regression, restore the prior reviewed version with `wrangler rollback VERSION_ID --name worldneverends-autopoiesis`, verify the prior catalog and replay the game. Fix the project in a new commit. Preserve archival commit links. For the initial deployment there is no previous version. If it must be withdrawn, detach only the newly added custom domain after confirming the service and owner.

## Reproduce the waterfront starter

This is a separate maintainer check. In an isolated trusted checkout, review the Baylight lockfile, compiled player, scene and licenses. Run `npm ci --ignore-scripts --prefix games/baylight`, then `node tools/prepare-waterfront.mjs` at the collection root. Expect a clean diff in `create/vendor/`. The normal release and the creator's offline build use the checked-in files without an install.

For a deliberate dependency update, review permissions and notices again before changing the pins in `tools/prepare-waterfront.mjs` and `create/build.mjs`. Follow [the offline checks](create/steps/offline.md) from the released ZIP. Compare the same camera, surface hits, gift prompts and reset in the live prototype, the offline file and the collection frame.
