import {
  BoxGeometry, CatmullRomCurve3, DirectionalLight, Group, HemisphereLight,
  InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, OrthographicCamera,
  Raycaster, Vector2, Scene, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'

// Corte esquemático. As camadas compartilham a mesma curva de contato.
export function createTissue(host: HTMLElement, onLost: () => void) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  const canvas = renderer.domElement
  const scene = new Scene()
  const camera = new OrthographicCamera(-5, 5, 3.25, -3.25, 0.1, 40)
  camera.position.z = 12
  const key = new DirectionalLight(0xffeedb, 2.1)
  key.position.set(-3, 5, 4)
  scene.add(key, new HemisphereLight(0xffeee1, 0xc49283, 1.7))
  const model = new Group()
  model.position.x = -1.25
  scene.add(model)
  const material = (color: number) => new MeshStandardMaterial({ color, roughness: .49 })
  const surfaces: Mesh<BoxGeometry, MeshStandardMaterial>[] = []
  const layers = [
    { top: 1.25, bottom: .91, color: 0xfab68a },
    { top: .91, bottom: -.43, color: 0xd97769 },
    { top: -.43, bottom: -1.6, color: 0xb96539 },
  ].map(({ top, bottom, color }) => {
    const geometry = new BoxGeometry(5.2, top - bottom, 2, 64, 1, 6)
    geometry.translate(0, (top + bottom) / 2, 0)
    const mesh = new Mesh(geometry, material(color))
    surfaces.push(mesh)
    model.add(mesh)
    const position = geometry.attributes.position!
    const rest = position.clone()
    return (center: number, pressure: number) => {
      for (let i = 0; i < position.count; i++) {
        const x = rest.getX(i), y = rest.getY(i)
        const ripple = Math.abs(y - .91) < .01 ? .05 * Math.sin(13 * x) : 0
        const depth = pressure * Math.exp(-1.7 * (x - center) ** 2)
        position.setY(i, y + ripple - depth * (y + 1.6) / 2.85)
      }
      position.needsUpdate = true
      geometry.computeVertexNormals()
    }
  })

  const sphere = new SphereGeometry(1, 16, 12)
  const fat = new InstancedMesh(sphere, material(0xffbd55), 42)
  const matrix = new Matrix4()
  model.add(fat)
  const vessels = new Group()
  model.add(vessels)
  const channel = material(0x52bbaa)
  const pearl = material(0xcaffed)
  pearl.emissive.setHex(0x76ab96)
  function vessel(points: number[][]) {
    const curve = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 1.02)))
    vessels.add(new Mesh(new TubeGeometry(curve, 54, .055, 8, false), channel))
    return curve
  }
  const path = vessel([[-2.55,.1],[-1.55,.46],[-.35,.04],[.72,.35],[1.45,.02],[2.55,.3]])
  vessel([[-2.3,.63],[-1.9,.6],[-1.55,.46]])
  vessel([[-1.36,-.24],[-.82,-.18],[-.35,.04]])
  vessel([[.02,.72],[.44,.58],[.72,.35]])
  vessel([[.8,-.29],[1.17,-.18],[1.45,.02]])
  const drops = new InstancedMesh(sphere, pearl, 7)
  vessels.add(drops)
  const ray = new Raycaster()
  const pointer = new Vector2()
  const groups = surfaces.map(mesh => [mesh.material])
  groups[1]!.push(channel, pearl)
  groups[2]!.push(fat.material)
  const baseColors = groups.map(group => group.map(m => m.color.clone()))
  let yaw = 0, pitch = 0
  let zoom = 0, lymph = true, stopped = false, visible = false
  let elapsed = 0, last = 0, frame = 0
  let lastPressure = -1
  function draw() {
    const center = 1.7 * Math.sin(elapsed * 1.35)
    const pressure = lymph ? 0 : .44 * (.74 + .26 * Math.cos(elapsed * 2.7))
    model.rotation.set(.33 - zoom * .0018 + pitch, -.46 + zoom * .0025 + yaw, 0)
    // Keep the projected silhouette clear of the legend and controls while turning.
    const tilt = Math.abs(model.rotation.x)
    const depth = 2.6 * Math.abs(Math.sin(model.rotation.y)) + 1.16 * Math.abs(Math.cos(model.rotation.y))
    const extent = 1.6 * Math.cos(tilt) + depth * Math.sin(tilt)
    model.scale.setScalar(Math.min(.78 + zoom * .0022, 2.18 / extent))
    if (pressure || lastPressure !== pressure) deform(center, pressure)
    lastPressure = pressure
    vessels.visible = lymph
    if (lymph) {
      for (let i = 0; i < drops.count; i++) {
        const pos = path.getPointAt((i / drops.count + elapsed * .16) % 1)
        drops.setMatrixAt(i, matrix.makeScale(.08,.08,.08).setPosition(pos))
      }
      drops.instanceMatrix.needsUpdate = true
    }
    renderer.render(scene, camera)
  }
  function deform(center: number, pressure: number) {
    for (const layer of layers) layer(center, pressure)
    for (let i = 0; i < fat.count; i++) {
      const x = (i % 14 - 6.5) * .366
      const squeeze = pressure * Math.exp(-1.7 * (x - center) ** 2) / 2.85
      const y = .985 - Math.floor(i / 14) * .39
      matrix.makeScale(.185, (.18 + .02 * Math.sin(i * 33)) * (1 - squeeze), .16)
      fat.setMatrixAt(i, matrix.setPosition(x, -1.6 + y * (1 - squeeze), 1))
    }
    fat.instanceMatrix.needsUpdate = true
  }
  function tick(now: number) {
    if (now - last > 32) {
      elapsed += Math.min(now - last, 65) / 1000
      last = now
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    draw()
    if (!stopped && zoom >= 50) frame = requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting)
    refresh()
  })
  const resize = new ResizeObserver(() => {
    const width = Math.round(Math.min(1200, host.clientWidth * Math.min(1.6, devicePixelRatio)))
    if (!width) return
    renderer.setSize(width, Math.round(width * .65), false)
    refresh()
  })
  function lost() {
    visible = false
    observer.disconnect()
    cancelAnimationFrame(frame)
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)
  host.append(canvas)
  observer.observe(host)
  resize.observe(host)
  document.addEventListener('visibilitychange', refresh)
  return {
    pick(x: number, y: number) {
      const rect = canvas.getBoundingClientRect()
      pointer.set(2 * (x - rect.left) / rect.width - 1, 1 - 2 * (y - rect.top) / rect.height)
      ray.setFromCamera(pointer, camera)
      const [hit] = ray.intersectObjects(lymph ? model.children : [...surfaces, fat], true)
      if (!hit) return -1
      if (hit.object === fat) return 2
      if (hit.object.parent === vessels) return 1
      return surfaces.findIndex(mesh => mesh === hit.object)
    },
    highlight(index: number) {
      groups.forEach((group, i) => {
        const strength = index < 0 ? 1 : i === index ? 1.24 : .38
        group.forEach((m, j) => {
          m.color.copy(baseColors[i]![j]!).multiplyScalar(strength)
          m.emissive.setHex(i === index ? 0x492408 : 0)
        })
      })
      pearl.emissive.setHex(index < 0 || index === 1 ? 0x76ab96 : 0)
      refresh()
    },
    rotate(dx: number, dy: number) {
      yaw += dx
      pitch = Math.max(-.72, Math.min(.43, pitch + dy))
      refresh()
    },
    reset() {
      yaw = pitch = 0
      refresh()
    },
    update(value: number, drainage: boolean, paused: boolean) {
      zoom = value
      lymph = drainage
      stopped = paused
      refresh()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      canvas.removeEventListener('webglcontextlost', lost)
      model.traverse(obj => {
        if (obj instanceof Mesh) {
          obj.geometry.dispose()
          obj.material.dispose()
          if (obj instanceof InstancedMesh) obj.dispose()
        }
      })
      renderer.dispose()
      canvas.remove()
    },
  }
}
