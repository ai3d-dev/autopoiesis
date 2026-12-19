// The offline adapter implements the subset of the online SDK used by this
// starter. The game, cue, hit feedback and reset logic are shared.
const offlineSDK = {
  worldUrl: (coord, {rev}) => 'https://worldneverends.com/go/' + coord + '?rev=' + rev,
  async mountWorld(stage, coord, {rev, view, variant, onSurfaceTap}) {
    const bytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0))
    const element = document.getElementById('waterfront-data')
    const data = new Blob([bytes(element.textContent)]).stream().pipeThrough(new DecompressionStream('gzip'))
    element.remove()
    const types = {Float32Array, Uint32Array, Uint8Array}
    const source = JSON.parse(await new Response(data).text(), (key, value) =>
      value?.typed ? new types[value.typed](bytes(value.base64).buffer) : value)
    if (source.coord !== coord || source.rev !== rev || variant) throw Error('This bundle needs its pinned waterfront.')
    const {recipe, parts} = source
    const {composeVisit, Matrix4, Vector3, createAnchor, resolveAnchor} = waterfront
    const canvas = document.createElement('canvas')
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', 'San Francisco. Drag or use arrow keys to aim. Press Enter to try the centre.')
    canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'
    stage.replaceChildren(canvas)
    const scene = await composeVisit(recipe, {canvas, buildGeometry:async () => ({parts, graph:null})})
    const {c, r} = scene
    c.fov = 67
    function resize() {
      const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight)
      c.aspect = w / h
      c.updateProjectionMatrix()
      r.setDrawingBufferSize(w, h, Math.min(2, devicePixelRatio, Math.sqrt(3000000 / (w*h))))
    }
    let yaw, pitch, pointer, frame
    function aim(y, p) {
      yaw = y
      pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, p))
      c.rotation.set(pitch, yaw, 0, 'YXZ')
      c.updateMatrixWorld()
    }
    function setView(name) {
      const [x, y, z, heading, tilt] = recipe.views[name]
      pointer = null
      c.position.set(x, y, z)
      aim(heading, tilt)
    }
    function pickAnchor(x, y, {id = 'touch'} = {}) {
      const hit = scene.hitAt(x * 2 - 1, 1 - y * 2)
      const objectIndex = hit?.object.userData.objectIndices?.[hit.instanceId]
      if (objectIndex == null) return null
      // An SDK anchor lives in the instance's local space. Convert the hit
      // and two camera axes before resolving it back into scene metres.
      const inv = new Matrix4()
      hit.object.getMatrixAt(hit.instanceId, inv)
      inv.premultiply(hit.object.matrixWorld).invert()
      const center = hit.point.clone().applyMatrix4(inv)
      const axis = i => new Vector3().setFromMatrixColumn(c.matrixWorld, i)
        .add(hit.point).applyMatrix4(inv).sub(center).toArray()
      return createAnchor(source, {id, objectIndex, center:center.toArray(), right:axis(0), up:axis(1)})
    }
    canvas.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return
      canvas.focus({preventScroll:true})
      canvas.setPointerCapture(e.pointerId)
      pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, yaw, pitch}
    }
    canvas.onpointermove = e => {
      if (e.pointerId !== pointer?.id) return
      const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y
      if (!pointer.drag && Math.hypot(dx, dy) < 5) return
      pointer.drag = true
      // Use the same radians per CSS pixel as the live view on touch and desktop.
      aim(pointer.yaw - dx * .004, pointer.pitch - dy * .004)
    }
    canvas.onpointerup = e => {
      if (e.pointerId !== pointer?.id) return
      const tap = !pointer.drag
      pointer = null
      const rect = canvas.getBoundingClientRect()
      if (tap) onSurfaceTap((e.clientX - rect.left)/rect.width, (e.clientY - rect.top)/rect.height)
    }
    canvas.onlostpointercapture = e => { if (e.pointerId === pointer?.id) pointer = null }
    canvas.onkeydown = e => {
      const d = e.shiftKey ? .01 : .04
      switch (e.key) {
        case 'ArrowLeft': aim(yaw + d, pitch); break
        case 'ArrowRight': aim(yaw - d, pitch); break
        case 'ArrowUp': aim(yaw, pitch + d); break
        case 'ArrowDown': aim(yaw, pitch - d); break
        case 'Enter': if (!e.repeat) onSurfaceTap(.5, .5); break
        default: return
      }
      e.preventDefault()
    }
    resize()
    setView(view)
    const observer = new ResizeObserver(resize)
    observer.observe(stage)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    function draw(now) {
      scene.draw(reduce.matches ? 0 : now / 1000)
      frame = requestAnimationFrame(draw)
    }
    draw(0)
    return {
      world:{coord, rev, recipe, title:recipe.title, credit:recipe.credit, rights:recipe.rights},
      setView, getPose:() => [...c.position.toArray(), yaw, pitch], pickAnchor,
      resolveAnchor:anchor => resolveAnchor(source, anchor),
      destroy() {
        observer.disconnect()
        cancelAnimationFrame(frame)
        scene.dispose()
        canvas.remove()
      }
    }
  }
}
