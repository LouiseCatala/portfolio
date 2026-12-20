"use client"

import { useEffect, useRef, useState } from "react"

function disposeGroup(group) {
  group.traverse(object => {
    object.geometry?.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach(material => { material?.map?.dispose(); material?.dispose() })
  })
}

function readPalette() {
  const styles = getComputedStyle(document.documentElement)
  return {
    surface: styles.getPropertyValue("--surface").trim(),
    secondary: styles.getPropertyValue("--surface2").trim(),
    text: styles.getPropertyValue("--text").trim(),
    line: styles.getPropertyValue("--line").trim(),
    muted: styles.getPropertyValue("--muted").trim(),
    blue: styles.getPropertyValue("--tech-wave-1").trim() || "#338ced",
    orange: styles.getPropertyValue("--tech-wave-2").trim() || "#e76624",
    green: styles.getPropertyValue("--tech-wave-3").trim() || "#00a888",
    red: styles.getPropertyValue("--tech-wave-sum").trim() || "#eb6263"
  }
}

function makeModel(THREE, settings, palette) {
  const root = new THREE.Group()
  const material = (color, metalness = .04, roughness = .62) => new THREE.MeshStandardMaterial({ color, metalness, roughness })
  const plastic = material("#18191b", .04, .34)
  const metal = material("#b7bcc2", .78, .28)
  const lineMat = new THREE.LineBasicMaterial({ color: "#35383c" })
  const chipMark = new THREE.MeshBasicMaterial({ color: "#e1e2df" })

  function block(x, z, width, depth, height, active = false, action = null, accent = palette.blue) {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    if (action) group.userData.action = action
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), active ? material(accent, .08, .3) : plastic)
    body.position.y = height / 2 - .28
    group.add(body)
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), lineMat)
    edge.position.copy(body.position)
    group.add(edge)
    const cap = new THREE.Mesh(new THREE.BoxGeometry(width * .78, .045, depth * .72), new THREE.MeshBasicMaterial({ color: active ? accent : "#303338" }))
    cap.position.y = height - .255
    group.add(cap)
    if (action) {
      for (const side of [-1, 1]) {
        const contact = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .3, 10), metal)
        contact.position.set(side * width * .25, -.32, 0)
        group.add(contact)
      }
    }
    if (active) {
      const glow = new THREE.PointLight(accent, .5, 1.6)
      glow.position.set(0, height + .05, 0)
      group.add(glow)
    }
    root.add(group)
    return group
  }

  function label(text, x, y, z, width = 1.5, color = palette.text) {
    const canvas = document.createElement("canvas")
    canvas.width = 512
    canvas.height = 128
    const context = canvas.getContext("2d")
    context.clearRect(0, 0, 512, 128)
    context.fillStyle = color
    context.font = "700 62px Arial, sans-serif"
    context.textAlign = "center"
    context.textBaseline = "middle"
    context.fillText(String(text), 256, 66, 480)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }))
    sprite.position.set(x, y, z)
    sprite.scale.set(width, width / 4, 1)
    root.add(sprite)
    return sprite
  }

  function wire(from, to, active = false, accent = "#22262b") {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const direction = b.clone().sub(a)
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, direction.length(), 10), new THREE.MeshStandardMaterial({ color: accent, roughness: .42 }))
    mesh.position.copy(a).add(b).multiplyScalar(.5)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    root.add(mesh)
  }

  function route(points, active = false, accent = "#22262b") {
    for (let index = 1; index < points.length; index++) wire(points[index - 1], points[index], active, accent)
  }

  function plotLine(points, color) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(...point)))
    const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color }))
    root.add(line)
    return line
  }

  function gridBackdrop() {
    const height = -.75
    for (let index = -4; index <= 4; index++) {
      const z = index
      plotLine([[-6, height, z], [6, height, z]], palette.line)
    }
    for (let index = -6; index <= 6; index++) {
      const x = index
      plotLine([[x, height, -4], [x, height, 4]], palette.line)
    }
  }

  function terminal(x, z, text, accent) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .12, 20), material(accent, .25, .35))
    post.position.set(x, -.19, z)
    root.add(post)
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .28, 10), metal)
    pin.position.set(x, -.39, z)
    root.add(pin)
    label(text, x, .18, z, .8, palette.text)
  }

  function dipChip(x, z, marking) {
    const chip = new THREE.Group()
    chip.position.set(x, -.30, z)
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, .38, .83), plastic)
    body.position.y = .18
    chip.add(body)
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.28, .025, .64), material("#222427", .02, .4))
    top.position.y = .39
    chip.add(top)
    for (let i = 0; i < 7; i++) {
      const pinX = -.39 + i * .13
      for (const side of [-1, 1]) {
        const elbow = new THREE.Mesh(new THREE.BoxGeometry(.055, .055, .2), metal)
        elbow.position.set(pinX, .01, side * .51)
        chip.add(elbow)
        const pin = new THREE.Mesh(new THREE.BoxGeometry(.055, .35, .055), metal)
        pin.position.set(pinX, -.16, side * .73)
        chip.add(pin)
      }
    }
    const notch = new THREE.Mesh(new THREE.TorusGeometry(.115, .025, 8, 24, Math.PI), chipMark)
    notch.rotation.x = Math.PI / 2
    notch.position.set(0, .415, -.34)
    chip.add(notch)
    const name = document.createElement("canvas")
    name.width = 512
    name.height = 128
    const ctx = name.getContext("2d")
    ctx.fillStyle = "#e7e8e5"
    ctx.font = "700 76px Arial"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(marking, 256, 64)
    const texture = new THREE.CanvasTexture(name)
    texture.colorSpace = THREE.SRGBColorSpace
    const print = new THREE.Mesh(new THREE.PlaneGeometry(.84, .21), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }))
    print.rotation.x = -Math.PI / 2
    print.position.y = .408
    chip.add(print)
    root.add(chip)
  }

  function axialResistor(x, z, bands = ["#8a4b23", "#8a4b23", "#8a4b23"]) {
    const leadLeft = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .48, 10), metal)
    leadLeft.rotation.z = Math.PI / 2
    leadLeft.position.set(x - .53, -.08, z)
    root.add(leadLeft)
    const leadRight = leadLeft.clone()
    leadRight.position.x = x + .53
    root.add(leadRight)
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.045, .26, .045), metal)
      leg.position.set(x + side * .53, -.20, z)
      root.add(leg)
    }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.105, .105, .68, 24), material("#d8c5a1", .06, .45))
    body.rotation.z = Math.PI / 2
    body.position.set(x, -.08, z)
    root.add(body)
    bands.forEach((color, index) => {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(.109, .109, .055, 24), material(color, .05, .35))
      band.rotation.z = Math.PI / 2
      band.position.set(x - .22 + index * .2, -.08, z)
      root.add(band)
    })
  }

  function lamp(x, active, labelText, accent = "#d93436") {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.22, 28, 18), new THREE.MeshPhysicalMaterial({ color: active ? "#d92432" : "#8b9097", emissive: active ? "#b8111d" : "#000000", emissiveIntensity: active ? 1.35 : 0, roughness: .16, metalness: 0, transparent: true, opacity: .92, clearcoat: .85 }))
    bulb.scale.set(.78, 1, .78)
    bulb.position.set(x, -.03, 0)
    root.add(bulb)
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .32, 8), metal)
      leg.position.set(x + side * .09, -.19, 0)
      root.add(leg)
    }
    if (active) { const light = new THREE.PointLight(accent, 2.5, 2.8); light.position.set(x, .38, 0); root.add(light) }
    label(labelText, x, .75, 0, .95)
  }

  if (settings.mode === "signal") {
    const graph = new THREE.Group()
    const gridMaterial = new THREE.LineBasicMaterial({ color: palette.line, transparent: true, opacity: .7 })
    const axisMaterial = new THREE.LineBasicMaterial({ color: palette.muted })
    const graphLineMaterial = new THREE.LineBasicMaterial({ color: palette.blue })
    const addLine = (from, to, lineMaterial) => {
      const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...from), new THREE.Vector3(...to)])
      const line = new THREE.Line(geometry, lineMaterial)
      graph.add(line)
    }
    for (let index = 0; index <= 10; index++) {
      const x = -3.8 + index * .76
      addLine([x, -1.65, -1.35], [x, -1.65, 1.35], gridMaterial)
      addLine([x, -1.65, 0], [x, 1.65, 0], index === 0 || index === 10 ? axisMaterial : gridMaterial)
    }
    for (let index = 0; index <= 4; index++) {
      const z = -1.35 + index * .675
      addLine([-3.8, -1.65, z], [3.8, -1.65, z], gridMaterial)
    }
    addLine([-3.8, -1.65, 0], [3.8, -1.65, 0], axisMaterial)
    const pointCount = 241
    const curveGeometry = new THREE.BufferGeometry()
    curveGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pointCount * 3), 3))
    const curve = new THREE.Line(curveGeometry, graphLineMaterial)
    graph.add(curve)
    const evaluate = phase => {
      const position = curve.geometry.attributes.position
      for (let index = 0; index < pointCount; index++) {
        const progress = index / (pointCount - 1)
        const cycles = progress * .02 * settings.frequency + phase
        const fraction = cycles - Math.floor(cycles)
        const value = settings.wave === "Sine" ? Math.sin(cycles * Math.PI * 2) : settings.wave === "Square" ? (fraction < .5 ? 1 : -1) : settings.wave === "Triangle" ? 1 - 4 * Math.abs(fraction - .5) : 2 * fraction - 1
        position.setXYZ(index, -3.8 + progress * 7.6, value * settings.amplitude * .3, 0)
      }
      position.needsUpdate = true
      curve.geometry.computeBoundingSphere()
    }
    let phase = 0
    evaluate(phase)
    graph.userData.animate = () => {
      if (settings.paused) return false
      phase += .006
      evaluate(phase)
      return true
    }
    root.add(graph)
    label("0 ms", -3.8, -1.92, 0, .8, palette.muted)
    label("10 ms", 0, -1.92, 0, .9, palette.muted)
    label("20 ms", 3.8, -1.92, 0, .9, palette.muted)
    label("+5 V", -4.45, 1.45, 0, .75, palette.muted)
    label("0 V", -4.45, 0, 0, .65, palette.muted)
    label("-5 V", -4.45, -1.4, 0, .75, palette.muted)
    root.userData.animate = graph.userData.animate
  } else if (settings.mode === "logic") {
    gridBackdrop()
    const on = settings.output === 1
    const chipCodes = { AND: "74HC08", OR: "74HC32", NOT: "74HC04", NAND: "74HC00", NOR: "74HC02", XOR: "74HC86", XNOR: "74HC266" }
    dipChip(-.14, 0, chipCodes[settings.gate] || "74HC08")
    block(-2.7, -.77, .64, .52, .48, settings.a === 1, "toggle-a", "#315fc4")
    label(`A  ${settings.a}`, -2.7, .58, -.77, 1.2)
    terminal(-3.9, -.77, "+5V", "#d93436")
    route([[-3.9, -.47, -.77], [-3.5, -.47, -.77], [-2.86, -.47, -.77]], false, "#d93436")
    if (settings.gate !== "NOT") {
      block(-2.7, .77, .64, .52, .48, settings.b === 1, "toggle-b", "#315fc4")
      label(`B  ${settings.b}`, -2.7, .58, .77, 1.2)
      terminal(-3.9, .77, "+5V", "#d93436")
      route([[-3.9, -.47, .77], [-3.5, -.47, .77], [-2.86, -.47, .77]], false, "#d93436")
      route([[-2.54, -.47, .77], [-1.35, -.47, .77], [-1.35, -.45, -.73], [-.4, -.45, -.73]], settings.b === 1, "#e5a52e")
    }
    route([[-2.54, -.47, -.77], [-1.8, -.47, -.77], [-1.8, -.45, -.73], [-.53, -.45, -.73]], settings.a === 1, "#27a66a")
    route([[-.27, -.45, -.73], [.55, -.45, -.73], [.55, -.33, -.77], [1.72, -.33, -.77]], on, "#d93436")
    axialResistor(2.25, -.77, ["#8a4b23", "#d93436", "#d8b44c"])
    route([[2.78, -.33, -.77], [3.11, -.35, 0]], on, "#d93436")
    terminal(4.05, .77, "GND", "#22262b")
    route([[3.29, -.35, 0], [3.75, -.35, 0], [3.75, -.47, .77], [4.05, -.47, .77]], false, "#22262b")
    route([[.25, -.45, .73], [.55, -.45, .73], [.55, -.47, .77], [3.75, -.47, .77]], false, "#22262b")
    lamp(3.2, on, `OUT ${settings.output}`)
  } else if (settings.mode === "led") {
    gridBackdrop()
    const on = settings.current > 0
    block(-3.1, -.77, .64, .52, .48, on, "toggle-led", "#315fc4")
    terminal(-4.2, -.77, "+V", "#d93436")
    route([[-4.2, -.47, -.77], [-3.26, -.47, -.77]], false, "#d93436")
    label(`${settings.voltage.toFixed(1)} V`, -2.85, .82, 0, 1.45)
    axialResistor(-1.42, -.77, ["#8a4b23", "#8a4b23", "#d8b44c"])
    route([[-2.94, -.47, -.77], [-2.03, -.33, -.77]], on, "#d93436")
    route([[-.89, -.33, -.77], [1.6, -.33, -.77], [1.6, -.35, 0], [3.11, -.35, 0]], on, "#d93436")
    label(`${settings.resistance} Ω`, 0, .72, 0, 1.5)
    terminal(4.0, -.77, "GND", "#22262b")
    route([[3.29, -.35, 0], [3.75, -.35, 0], [3.75, -.47, -.77], [4.0, -.47, -.77]], false, "#22262b")
    lamp(3.2, on, "RED LED", "#d93436")

  }
  return root
}

export default function LabScene3D({ mode, gate, a, b, output, current, voltage, resistance, wave, frequency, amplitude, paused, onInteract, label }) {
  const mount = useRef(null)
  const engine = useRef(null)
  const callback = useRef(onInteract)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  callback.current = onInteract

  useEffect(() => {
    let cancelled = false
    let frame
    let resizeObserver
    let themeObserver
    let media
    let themeChange
    let pointerDown
    let pointerMove
    let pointerUp
    import("three").then(THREE => {
      if (cancelled || !mount.current) return
      const element = mount.current
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(38, 1, .1, 100)
      const cameraTarget = new THREE.Vector3(0, mode === "signal" ? -.15 : 0, 0)
      if (mode === "signal") camera.position.set(0, 1.8, 6.8)
      else camera.position.set(0, 4.9, 10.2)
      camera.lookAt(cameraTarget)
      let renderer
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }) }
      catch { setFailed(true); return }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setClearColor(0x000000, 0)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.domElement.style.width = "100%"
      renderer.domElement.style.height = "100%"
      renderer.domElement.style.display = "block"
      renderer.domElement.style.touchAction = "none"
      element.appendChild(renderer.domElement)
      scene.add(new THREE.AmbientLight(0xffffff, 2))
      const key = new THREE.DirectionalLight(0xffffff, 3)
      key.position.set(-3, 7, 6)
      scene.add(key)
      const fill = new THREE.DirectionalLight(0x9aa8c0, 1.2)
      fill.position.set(5, 3, -4)
      scene.add(fill)
      const root = new THREE.Group()
      scene.add(root)
      const state = { THREE, scene, camera, renderer, root, model: null, targetX: 0, targetY: mode === "signal" ? 0 : -.13, visible: true, paletteVersion: 0 }
      engine.current = state
      const resize = () => { const width = Math.max(1, element.clientWidth); const height = Math.max(1, element.clientHeight); camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); renderer.render(scene, camera) }
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(element)
      media = window.matchMedia("(prefers-reduced-motion: reduce)")
      const animate = () => {
        frame = null
        if (!state.visible) return
        const factor = media.matches ? 1 : .16
        root.rotation.x += (state.targetX - root.rotation.x) * factor
        root.rotation.y += (state.targetY - root.rotation.y) * factor
        const keepAnimating = state.model?.userData.animate?.() ?? false
        renderer.render(scene, camera)
        if (keepAnimating || Math.abs(state.targetX - root.rotation.x) > .001 || Math.abs(state.targetY - root.rotation.y) > .001) frame = requestAnimationFrame(animate)
      }
      animate()
      const intersection = new IntersectionObserver(entries => { state.visible = entries[0]?.isIntersecting ?? true; if (state.visible && !frame) frame = requestAnimationFrame(animate) })
      intersection.observe(element)
      state.intersection = intersection
      let start = null
      pointerDown = event => { start = { x: event.clientX, y: event.clientY, rotation: state.targetY }; renderer.domElement.setPointerCapture(event.pointerId) }
      pointerMove = event => {
        if (!start) return
        state.targetY = Math.max(-.65, Math.min(.65, start.rotation + (event.clientX - start.x) * .005))
        state.targetX = Math.max(-.25, Math.min(.25, -(event.clientY - start.y) * .003))
        if (!frame) frame = requestAnimationFrame(animate)
      }
      pointerUp = event => {
        if (!start) return
        const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y)
        start = null
        if (distance > 8 || !state.model) return
        const rect = renderer.domElement.getBoundingClientRect()
        const clickX = event.clientX - rect.left
        const clickY = event.clientY - rect.top
        const targets = state.model.children.filter(object => object.userData.action)
        const closest = targets.map(object => {
          const center = object.localToWorld(new THREE.Vector3(0, -.04, 0)).project(camera)
          const x = (center.x + 1) * rect.width / 2
          const y = (1 - center.y) * rect.height / 2
          return { action: object.userData.action, distance: Math.hypot(clickX - x, clickY - y) }
        }).sort((first, second) => first.distance - second.distance)[0]
        if (closest && closest.distance < Math.min(rect.width, rect.height) * .12) callback.current?.(closest.action)
      }
      renderer.domElement.addEventListener("pointerdown", pointerDown)
      renderer.domElement.addEventListener("pointermove", pointerMove)
      renderer.domElement.addEventListener("pointerup", pointerUp)
      themeChange = () => { state.paletteVersion++; window.dispatchEvent(new Event("lab-theme-change")) }
      themeObserver = new MutationObserver(themeChange)
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themeChange)
      state.resize = resize
      state.resizeObserver = resizeObserver
      state.themeObserver = themeObserver
      state.themeChange = themeChange
      state.pointerDown = pointerDown
      state.pointerMove = pointerMove
      state.pointerUp = pointerUp
      state.media = media
      state.animate = animate
      state.requestRender = () => { if (!frame) frame = requestAnimationFrame(animate) }
      state.wheel = event => {
        event.preventDefault()
        const offset = camera.position.clone().sub(cameraTarget)
        const distance = THREE.MathUtils.clamp(offset.length() * (event.deltaY > 0 ? 1.1 : .9), 6.5, 18)
        camera.position.copy(cameraTarget).add(offset.normalize().multiplyScalar(distance))
        camera.lookAt(cameraTarget)
        if (!frame) frame = requestAnimationFrame(animate)
      }
      renderer.domElement.addEventListener("wheel", state.wheel, { passive: false })
      setReady(true)
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      const state = engine.current
      if (!state) return
      state.intersection?.disconnect()
      state.resizeObserver?.disconnect()
      state.themeObserver?.disconnect()
      window.matchMedia("(prefers-color-scheme: dark)").removeEventListener("change", state.themeChange)
      state.renderer.domElement.removeEventListener("pointerdown", state.pointerDown)
      state.renderer.domElement.removeEventListener("pointermove", state.pointerMove)
      state.renderer.domElement.removeEventListener("pointerup", state.pointerUp)
      state.renderer.domElement.removeEventListener("wheel", state.wheel)
      if (state.model) disposeGroup(state.model)
      state.renderer.dispose()
      state.renderer.domElement.remove()
      engine.current = null
    }
  }, [])

  useEffect(() => {
    if (!ready || !engine.current) return
    const state = engine.current
    const rebuild = () => {
      if (state.model) { state.root.remove(state.model); disposeGroup(state.model) }
      state.model = makeModel(state.THREE, { mode, gate, a, b, output, current, voltage, resistance, wave, frequency, amplitude, paused }, readPalette())
      state.root.add(state.model)
      state.renderer.render(state.scene, state.camera)
      if (state.model.userData.animate && !state.media.matches) state.requestRender()
    }
    rebuild()
    window.addEventListener("lab-theme-change", rebuild)
    return () => window.removeEventListener("lab-theme-change", rebuild)
  }, [ready, mode, gate, a, b, output, current, voltage, resistance, wave, frequency, amplitude, paused])

  return <div className="lab-scene" role="img" aria-label={label}>
    <div ref={mount} className="lab-scene-canvas" aria-hidden="true" />
    {failed && <span className="lab-scene-fallback">3D view unavailable in this browser. Use the controls to continue.</span>}
    <div className="lab-scene-hud" aria-hidden="true"><span>LIVE MODEL</span><span>DRAG TO ROTATE · SCROLL TO ZOOM</span></div>
  </div>
}
