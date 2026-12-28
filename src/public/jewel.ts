import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Mesh,
  TorusGeometry,
  MeshStandardMaterial,
  DirectionalLight,
  HemisphereLight,
} from 'three'

// Anel luminoso sobre a fotografia. Renderiza somente em resposta ao ponteiro.
export function mount(host: HTMLElement) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  camera.position.z = 4
  const mesh = new Mesh(
    new TorusGeometry(0.86, 0.003, 10, 160),
    new MeshStandardMaterial({
      color: 0xffdb95,
      metalness: 0.6,
      roughness: 0.23,
    }),
  )
  const light = new DirectionalLight(0xffefda, 3)
  light.position.set(3, 4, 3)
  scene.add(mesh, light, new HemisphereLight(0xfff3ca, 0xad6844, 2))
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.append(renderer.domElement)
  let visible = false
  let frame = 0
  function draw() {
    frame = 0
    if (visible) renderer.render(scene, camera)
  }
  function move(e: PointerEvent) {
    const rect = host.getBoundingClientRect()
    mesh.rotation.set(
      0.3 + ((e.clientY - rect.top) / rect.height - 0.5) * 0.45,
      0.35 + ((e.clientX - rect.left) / rect.width - 0.5) * 0.5,
      -0.5,
    )
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible) draw()
  })
  visibility.observe(host)
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    draw()
  })
  resize.observe(host)
  host.addEventListener('pointermove', move)
  return () => {
    visibility.disconnect()
    resize.disconnect()
    host.removeEventListener('pointermove', move)
    cancelAnimationFrame(frame)
    mesh.geometry.dispose()
    mesh.material.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
