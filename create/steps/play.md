# 3 · Play

Build one short, complete encounter. Turn the inherited tide or gift into the first clue. If there are three notes, make their order discoverable even when muted. Invent an original action beyond the starter’s clock exercise.

Edit game.js. `begin` sets up the first clue and resets state. In `touch`, hit is null on a miss. Otherwise it contains id, material, point in metres and the SDK anchor. Use these or `visit.getPose()` instead of fixed screen pixels. `say(text)` gives feedback. The second argument true marks a win.

Teach the rule through a near miss. Give success a visible consequence. Play a miss, a win and a reset using the actual controls. Save that small working game.

Update NEXT.md. [Next · Surprise](surprise.md) · [Blocked](limited.md)
