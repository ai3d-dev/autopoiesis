# 3 · Play

Make one short, complete encounter. Turn the inherited tide or gift into a rule the player can discover. If it has three notes, show their order even when muted. With no gift, use the clue you invented in Discover.

Replace the clock exercise in [game.js](../game.js). Keep the same rule for live and offline play.

- `begin({say, visit})` sets up the first clue and resets state.
- `touch({hit, say, visit, offerGift})` receives `hit` as `null` on a miss. A hit has `id`, `material`, `point` in metres and an `anchor`. Use geometry or the camera pose to judge the move.
- `say(text)` gives feedback. Use `say(text, true)` for a win.
- Call `offerGift(name, prompt)` after the win. In the example, touching the left half of the clock gives you a compass. The right half gives you a bell. Both prompts work in a fresh conversation.

Let a near miss teach the rule. Show what changes on success. Try a miss, a win and a reset with the actual controls. Save a working copy.

Update `NEXT.md`. [Next · Surprise](surprise.md) · [Blocked](limited.md)
