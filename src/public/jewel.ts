import {
  CatmullRomCurve3,
  InstancedMesh,
  Matrix4,
  Group,
  Mesh,
  MeshMatcapMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  CanvasTexture,
  SRGBColorSpace,
} from 'three'

// Reflexos de estúdio. A textura é compartilhada por todas as peças de ouro.
function studioGold() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const ctx = tile.getContext('2d')!
  const gradient = ctx.createLinearGradient(20, 0, 96, 128)
  const stops = [
    '#693108',
    '#ffdb78',
    '#fff9da',
    '#b45c0e',
    '#ffec9d',
    '#87410b',
    '#fff7cd',
    '#e3a037',
    '#743308',
  ]
  stops.forEach((value, i) =>
    gradient.addColorStop(i / (stops.length - 1), value),
  )
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const map = new CanvasTexture(tile)
  map.colorSpace = SRGBColorSpace
  return map
}

function charm(icon: string, gold: MeshMatcapMaterial) {
  const group = new Group()
  const dot = (x: number, y: number, z: number, r: number) => {
    const bead = new Mesh(new SphereGeometry(r, 10, 8), gold)
    bead.position.set(x, y, z)
    group.add(bead)
  }
  const stroke = (coords: number[][], closed = false, r = 0.09) => {
    const curve = new CatmullRomCurve3(
      coords.map(([x, y, z]) => new Vector3(x, y, z)),
      closed,
    )
    group.add(new Mesh(new TubeGeometry(curve, 40, r, 8, closed), gold))
  }
  switch (icon) {
    case 'waves':
      for (const y of [-0.48, 0, 0.48])
        stroke([
          [-1, y],
          [-0.5, y + 0.18],
          [0.45, y - 0.18],
          [1, y],
        ])
      break
    case 'ribbon':
      stroke(
        [
          [-1, -0.3],
          [-0.66, -0.5],
          [0, 0, 0.2],
          [0.7, 0.52],
          [1, 0.24],
          [0.72, -0.25],
          [0, 0, -0.2],
          [-0.7, 0.23],
        ],
        true,
        0.13,
      )
      break
    case 'drop':
      stroke(
        [
          [0, 1],
          [-0.62, -0.24],
          [0, -0.92],
          [0.62, -0.24],
        ],
        true,
        0.13,
      )
      dot(0.23, -0.33, 0, 0.14)
      break
    case 'sphere': {
      const beads = new InstancedMesh(
        new SphereGeometry(0.145, 10, 8),
        gold,
        48,
      )
      group.add(beads)
      for (let i = 0; i < 48; i++) {
        const y = 1 - (2 * (i + 0.5)) / 48,
          a = i * 2.4,
          r = Math.sqrt(1 - y * y)
        beads.setMatrixAt(
          i,
          new Matrix4().makeTranslation(r * Math.cos(a), y, r * Math.sin(a)),
        )
      }
      break
    }
    case 'branch':
      stroke([
        [-0.8, -0.85],
        [0, 0],
        [0.58, 0.95],
      ])
      for (const [x, y] of [
        [-0.65, 0.24],
        [0.85, -0.14],
        [-0.18, 0.77],
        [0.82, 0.51],
      ] as const) {
        stroke([
          [x * 0.45 - 0.1, y - 0.38],
          [x * 0.7, y - 0.2],
          [x, y],
        ])
        dot(x, y, 0, 0.18)
      }
      break
    default:
      for (const angle of [-0.9, 0, 0.9])
        stroke(
          [
            [0, -0.7],
            [Math.sin(angle - 0.38), Math.cos(angle - 0.38) - 0.5],
            [1.45 * Math.sin(angle), 1.45 * Math.cos(angle) - 0.5],
            [Math.sin(angle + 0.38), Math.cos(angle + 0.38) - 0.5],
          ],
          true,
          0.065,
        )
  }
  return group
}

// A borda usa a distância à superfície da cápsula. O centro translúcido
// deixa a imagem e o desfoque CSS visíveis sem copiar o vídeo para a GPU.
function glass() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { aspect: { value: 1 }, light: { value: 0 } },
    vertexShader: `varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v; uniform float aspect,light;
 void main(){
 vec2 p=2.*v-1.; p.x*=aspect;
 vec2 q=vec2(sign(p.x)*max(abs(p.x)-aspect+1.,0.),p.y);
 float d=1.-length(q);
 float rim=1.-smoothstep(.0,.19,d);
 float h=sin(6.*q.y+3.*p.x+light);
 float shine=pow(max(0.,h),10.);
 vec3 c=mix(vec3(.74,.43,.17),vec3(1.,.98,.89),.5+.5*h);
 c=mix(c,vec3(1.),shine+0.25);
 float opacity=rim*(.44+.55*shine)+.42*exp(-abs(d-.088)*64.);
 gl_FragColor=vec4(c,opacity*smoothstep(0.,.035,d));
 }`,
  })
}

export function mount(host: HTMLElement, buttons: HTMLButtonElement[]) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'jewel'
  const scene = new Scene()
  const camera = new OrthographicCamera(0, 1, 1, 0, 0.1, 500)
  camera.position.z = 200
  const map = studioGold()
  const gold = new MeshMatcapMaterial({ matcap: map })
  const plane = new PlaneGeometry()
  const parts = buttons.map((button) => {
    const jewel = charm(button.dataset.icon || '', gold)
    const lens = new Mesh(plane, glass())
    scene.add(jewel, lens)
    return { lens, jewel }
  })
  host.prepend(canvas)
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio))
    renderer.setSize(w, h, false)
    camera.right = w
    camera.top = h
    camera.updateProjectionMatrix()
  }
  function draw(poses: Pose[], time: number) {
    parts.forEach(({ lens, jewel }, i) => {
      const p = poses[i]!
      jewel.visible = lens.visible = p.w > 1
      if (!lens.visible) return
      lens.scale.set(p.w, p.h, 1)
      lens.position.set(p.x, camera.top - p.y, 0)
      lens.material.uniforms.aspect!.value = p.w / p.h
      lens.material.uniforms.light!.value = time * 0.85 + i * 1.7
      jewel.position.set(p.x - p.w / 2 + p.iconX, camera.top - p.y, 40)
      jewel.scale.setScalar(p.radius * (1 + p.accent * 0.19))
      jewel.rotation.y = 0.27 * Math.sin(time * 0.9 + i) + p.accent * 0.58
      jewel.rotation.z = 0.07 * Math.sin(time + i) + p.accent * 0.12
    })
    renderer.render(scene, camera)
  }
  return {
    canvas,
    resize,
    draw,
    dispose() {
      canvas.remove()
      scene.traverse((o) => {
        if (o instanceof InstancedMesh) o.dispose()
        if (o instanceof Mesh && o.geometry !== plane) o.geometry.dispose()
      })
      parts.forEach((p) => p.lens.material.dispose())
      plane.dispose()
      map.dispose()
      gold.dispose()
      renderer.dispose()
    },
  }
}
export type Pose = {
  x: number
  y: number
  w: number
  h: number
  radius: number
  iconX: number
  accent: number
}
