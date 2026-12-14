'use strict'
const $ = (id) => document.getElementById(id),
  { sin, cos, PI, abs, min, max, floor, hypot, random } = Math,
  clamp = (v, a, b) => max(a, min(b, v))
// Positions in illustrated map units, routes are bidirectional.
const hubs = [
  ['Juneau', 131, 88],
  ['Whitehorse', 354, 78],
  ['Wrangell', 212, 206],
  ['Cedar Narrows', 325, 326],
  ['Phoenix', 401, 667],
  ['Window Rock', 482, 524],
  ['Santa Fe', 617, 636],
  ['Rapid City', 723, 315],
  ['Tulsa', 829, 550],
  ['Okmulgee', 823, 682],
  ['Mobile', 1030, 773],
  ['Key West', 1243, 913],
  ['Halcyon Key', 1440, 851],
  ['Delaware', 1370, 456],
  ['Washington', 1204, 498],
  ['Nevada', 279, 461],
  ['Caymans', 1041, 940],
  ['Anchorage', 570, 86],
]
const edges = [
  [0, 1],
  [0, 2],
  [1, 17],
  [1, 2],
  [2, 3],
  [3, 15],
  [3, 7],
  [15, 4],
  [15, 5],
  [4, 5],
  [4, 6],
  [5, 6],
  [5, 7],
  [6, 9],
  [7, 8],
  [8, 9],
  [8, 14],
  [8, 10],
  [9, 10],
  [10, 11],
  [10, 16],
  [10, 14],
  [11, 12],
  [11, 16],
  [12, 16],
  [13, 14],
  [13, 12],
  [14, 11],
  [7, 17],
  [17, 0],
]
const links = hubs.map((h, i) => edges.filter((e) => e.includes(i)).map(([a, b]) => (a === i ? b : a))),
  desks = [0, 4, 6, 7, 11, 14],
  colors = ['#ffb34b', '#49d5cc', '#e75c55', '#ba9aec']
const canvas = $('pieces'),
  g = canvas.getContext('2d'),
  surface = $('surface'),
  s = surface.getContext('2d'),
  base = new Image()
let angle = -0.034,
  tilt = 0.47,
  zoom = 1,
  panX = 0,
  panY = 0,
  W,
  H,
  S,
  t = 0,
  drag,
  hover = -1,
  selected = 4,
  anim = [],
  decals = [],
  cache,
  seed = 4782,
  storm = false
function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function wood() {
  let v = $('wood'),
    d = v.getContext('2d')
  v.width = 1536
  v.height = 1024
  let a = d.createImageData(v.width, v.height)
  for (let y = 0; y < 1024; y++) {
    let k = rand() * 9,
      off = floor(y / 170)
    for (let x = 0; x < 1536; x++) {
      let f =
          y + 9 * sin(x / 270 + y * 0.016) + 5 * sin(x / 152 + y * 0.028) + 2 * sin(x / 90 + y * 0.05),
        v =
          k +
          sin(f * 0.68) * 5 +
          sin(f * 0.28) * 5 +
          sin(f * 1.9) * 4 +
          sin(f * 4 + 0.3 * sin(x * 0.08)) * 6 +
          rand() * 12 +
          9 * sin(f * 0.07) +
          10 * sin(off * 17) -
          45 * (y % 170 < 3)
      let i = (x + 1536 * y) * 4
      a.data[i] = 93 + v
      a.data[i + 1] = 52 + 0.72 * v
      a.data[i + 2] = 28 + 0.54 * v
      a.data[i + 3] = 255
    }
  }
  d.putImageData(a, 0, 0)
}
function compass(x, y) {
  s.save()
  s.translate(x, y)
  s.strokeStyle = '#e6c78b'
  s.fillStyle = '#efd59a'
  s.lineWidth = 1.4
  for (let r of [65, 72, 89]) {
    s.beginPath()
    s.arc(0, 0, r, 0, PI * 2)
    s.stroke()
  }
  for (let i = 0; i < 72; i++) {
    s.rotate(PI / 36)
    s.fillRect(0, 72, 1, i % 3 ? 6 : 14)
  }
  for (let i = 0; i < 8; i++) {
    s.rotate(PI / 4)
    let h = i % 2 ? 114 : 54
    s.beginPath()
    s.moveTo(-12, 0)
    s.lineTo(0, -h)
    s.lineTo(12, 0)
    s.lineTo(0, 0)
    s.closePath()
    s.stroke()
    s.beginPath()
    s.moveTo(0, 0)
    s.lineTo(0, -h)
    s.lineTo(12, 0)
    s.fill()
  }
  s.font = '26px Title'
  s.textAlign = 'center'
  s.fillText('N', 0, -121)
  s.restore()
}
function paint() {
  if (!base.naturalWidth) return
  s.drawImage(base, 0, 0, 1536, 1024)
  s.fillStyle = '#061b1c35'
  s.fillRect(0, 0, 1536, 1024)
  s.strokeStyle = '#d4b379a8'
  s.strokeRect(14, 14, 1508, 996)
  compass(175, 831)
  s.font = 'italic 26px Georgia'
  s.textAlign = 'center'
  s.fillStyle = '#efd6a6ac'
  for (let [x, y, name] of [
    [908, 99, 'United States'],
    [755, 952, 'Gulf of Mexico'],
    [1398, 970, 'San Lázaro Keys'],
  ])
    s.fillText(name, x, y)
  for (let [a, b] of edges) {
    let [, x, y] = hubs[a],
      [, u, v] = hubs[b],
      sea = a === 11 || b === 11 || a === 12 || b === 12 || b === 16 || a === 0
    s.beginPath()
    s.moveTo(x, y)
    s.lineTo(u, v)
    s.setLineDash([])
    s.strokeStyle = '#031415aa'
    s.lineWidth = 6
    s.stroke()
    s.setLineDash(sea ? [6, 8] : [14, 7])
    s.strokeStyle = sea ? '#a6ece3' : '#fbe3a3'
    s.lineWidth = 3
    s.stroke()
  }
  s.setLineDash([])
  s.lineWidth = 2
  for (let i = 0; i < 4; i++) {
    let x = i % 2 ? 1515 : 21,
      y = i > 1 ? 1004 : 20
    s.fillStyle = '#d5af68'
    s.beginPath()
    s.arc(x, y, 7, 0, 7)
    s.fill()
  }
  // Miniature island shallows
  for (let [x, y, r] of [
    [1440, 851, 46],
    [1041, 940, 32],
    [1243, 913, 28],
    [354, 78, 32],
    [570, 86, 30],
  ]) {
    for (let j = 3; j > 0; j--) {
      s.fillStyle = ['', '#8a8050', '#937038', '#5cbcb44f'][j]
      s.beginPath()
      s.ellipse(x, y, r * j * 0.55, r * j * 0.31, -0.54, 0, 7)
      s.fill()
    }
  }
}
function resize() {
  let r = canvas.getBoundingClientRect(),
    d = min(2, devicePixelRatio || 1)
  W = r.width
  H = r.height
  if (!W || !H) return
  canvas.width = W * d
  canvas.height = H * d
  g.setTransform(d, 0, 0, d, 0, 0)
  camera()
}
function camera() {
  S = min(W / 1765, H / (1080 * cos(tilt) + 85)) * zoom
  $('board').style.transform =
    'translate(' +
    (W / 2 + panX) +
    'px,' +
    (H * 0.475 + panY) +
    'px) perspective(' +
    3300 * S +
    'px) scale3d(' +
    [S, S, S] +
    ') rotateX(' +
    tilt +
    'rad) rotateZ(' +
    angle +
    'rad) translate(-768px,-512px)'
}
function project(x, y, z = 0) {
  x -= 768
  y -= 512
  let a = x * cos(angle) - y * sin(angle),
    b = x * sin(angle) + y * cos(angle),
    dep = b * sin(tilt) + z * cos(tilt),
    f = S / (1 - dep / 3300)
  return [W * 0.5 + panX + a * f, H * 0.475 + panY + (b * cos(tilt) - z * sin(tilt)) * f, dep, f]
}
function face(points, c, b, w = 1) {
  g.beginPath()
  for (let p of points) g.lineTo(p[0], p[1])
  g.closePath()
  g.fillStyle = c
  g.fill()
  if (b) {
    g.strokeStyle = b
    g.lineWidth = w
    g.stroke()
  }
}
function circle(x, y, r, c, b, w = 1) {
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fillStyle = c
  g.fill()
  if (b) {
    g.strokeStyle = b
    g.lineWidth = w
    g.stroke()
  }
}
function ellipse(x, y, w, h, c) {
  g.beginPath()
  g.ellipse(x, y, w, h, 0, 0, 7)
  g.fillStyle = c
  g.fill()
}
function glow(x, y, r, color) {
  let q = g.createRadialGradient(x, y, 0, x, y, r)
  q.addColorStop(0, color)
  q.addColorStop(1, 'transparent')
  circle(x, y, r, q)
}
let faces = []
function mesh(coords, c, b) {
  let p = coords.map((v) => project(...v))
  faces.push([p.reduce((r, k) => r + k[2], 0) / p.length, p, c, b])
}
function solid(x, y, z, w, d, h, col, rot = 0, outline = '#0a10136b') {
  let pt = (i, j, k) => [
      x + (i * w * cos(rot)) / 2 - (j * d * sin(rot)) / 2,
      y + (i * w * sin(rot)) / 2 + (j * d * cos(rot)) / 2,
      z + h * k,
    ],
    A = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
  let top = A.map(([i, j]) => pt(i, j, 1)),
    bottom = A.map(([i, j]) => pt(i, j, 0))
  for (let i = 0; i < 4; i++) {
    let j = (i + 1) % 4
    mesh([bottom[i], bottom[j], top[j], top[i]], col[i % 2 ? 1 : 2], outline)
  }
  mesh(top, col[0], outline)
}
function finish() {
  faces.sort((a, b) => a[0] - b[0])
  for (let [, p, c, b] of faces) face(p, c, b, 0.6)
  faces = []
}
const brass = ['#ffdb81', '#94602b', '#c58c40'],
  white = ['#fff4d2', '#dba76c', '#b97a3a'],
  black = ['#39434b', '#0d1015', '#1a2028'],
  red = ['#ef7352', '#b53428', '#75211d']
function shadow(x, y, r) {
  let [u, v, , f] = project(x, y)
  ellipse(u + 6 * f, v + 7 * f, r * f, r * f * 0.61, '#04080c8c')
}
function plane(x, y, z) {
  shadow(x, y, 60)
  const r = -0.28,
    part = (a, b, h, w, d, l, col) =>
      solid(x + a * cos(r) - b * sin(r), y + a * sin(r) + b * cos(r), z + h, w, d, l, col, r)
  for (let j of [-1, 1]) {
    part(5, j * 17, 1, 67, 8, 8, white)
    part(2, j * 12, 7, 14, 5, 19, black)
  }
  part(-7, 0, 23, 95, 17, 17, brass)
  part(18, 0, 39, 26, 16, 10, black)
  part(12, 0, 48, 26, 129, 6, brass)
  part(-46, 0, 33, 18, 48, 4, brass)
  part(-47, 0, 37, 15, 5, 17, red)
  part(42, 0, 28, 5, 43, 5, black)
  for (let j of [-1, 1]) part(12, j * 53, 54, 26, 6, 1, red)
  finish()
}
function boat(x, y, z, r = 0) {
  shadow(x, y, 21)
  solid(x, y, z, 32, 14, 9, black, r)
  solid(x, y, z + 9, 21, 13, 8, white, r)
  solid(x, y, z + 17, 4, 4, 15, brass)
  finish()
  let [a, b] = project(x, y, z + 31)
  glow(a, b, 11, '#ffe987cc')
  circle(a, b, 2, '#fffdd8')
}
function pin(x, y, h, col, letter = '') {
  let [a, b, , f] = project(x, y),
    [u, v] = project(x, y, h)
  shadow(x, y, 19)
  g.strokeStyle = '#191812'
  g.lineWidth = 6 * f
  g.beginPath()
  g.moveTo(a, b)
  g.lineTo(u, v)
  g.stroke()
  g.strokeStyle = '#fce4a6'
  g.lineWidth = 2 * f
  g.stroke()
  let r = max(6, f * (letter ? 23 : 15)),
    grad = g.createRadialGradient(u - r * 0.35, v - r * 0.48, 0, u, v, r)
  grad.addColorStop(0, '#fff9d9')
  grad.addColorStop(0.32, col)
  grad.addColorStop(0.7, col)
  grad.addColorStop(1, '#251e18')
  circle(u, v, r, grad, '#ffda90', 1)
  if (letter) {
    g.fillStyle = '#131e1e'
    g.font = 'bold ' + max(10, r * 1.14) + 'px Body'
    g.textAlign = 'center'
    g.fillText(letter, u, v + r * 0.37)
  }
}
function fly(from, to, key = 'plane', seat = -1) {
  anim = anim.filter((a) => a.key !== key || a.seat !== seat)
  anim.push({ from, to, key, seat, start: performance.now() })
}
function loc(i, key = '', seat = -1) {
  let [, x, y] = hubs[i],
    a = anim.find((o) => o.key === key && o.seat === seat)
  if (!a) return [x, y, 0]
  let k = clamp((performance.now() - a.start) / 850, 0, 1),
    [, u, v] = hubs[a.from]
  return [u + (x - u) * k, v + (y - v) * k, 120 * sin(k * PI)]
}
function stamp(i) {
  decals.push({ i, start: performance.now() })
}
function mini(i, x, y) {
  let col = i === 4 ? '#bc713a' : '#356353'
  for (let j = 0; j < 4; j++) {
    let a = x + 20 * j - 40,
      b = y + 15 * sin(j * 31)
    if (i === 4) {
      solid(a, b, 0, 20, 17, 14 + j * 4, ['#e9af63', col, '#78412c'])
      continue
    }
    for (let k = 0; k < 5; k++) {
      let v = (k * PI * 2) / 5,
        n = v + PI * 0.4
      mesh(
        [
          [a + 14 * cos(v), b + 14 * sin(v), 0],
          [a + 14 * cos(n), b + 14 * sin(n), 0],
          [a, b, 34 + j * 3],
        ],
        ['#92a978', col, '#245043', '#203a39', '#557758'][k],
      )
    }
  }
  finish()
}
function renderMap(ms) {
  if (!W || !H) return
  t = ms * 0.001
  g.clearRect(0, 0, W, H)
  g.textAlign = 'center'
  anim = anim.filter((a) => ms - a.start < 850)
  decals = decals.filter((a) => ms - a.start < 850)
  mini(2, 173, 146)
  mini(4, 380, 585)
  mini(12, 1430, 848)
  storm = state.ch === 5 && state.phase !== 'setup'
  if (storm) {
    g.fillStyle = '#00193161'
    g.fillRect(0, 0, W, H)
    let [x, y] = project(1440, 851)
    g.save()
    g.translate(x, y)
    g.rotate(sin(t) * 1.9)
    face(
      [
        [0, 0],
        [-260, -45],
        [-260, 45],
      ],
      '#fff2',
    )
    glow(0, 0, 80, '#ffe8b94a')
    g.restore()
  }
  let a = state.game,
    labels = []
  for (let i = 0; i < hubs.length; i++) {
    let [name, x, y] = hubs[i],
      [u, v, , f] = project(x, y),
      r = f * 16,
      col = i === selected ? '#ffcb60' : desks.includes(i) ? '#6cf1df' : '#f3d496',
      n = a ? a.risk[i] : [7, 8, 10, 13, 15].includes(i) ? 2 : 0
    if (state.marks[i]) {
      let d = decals.find((b) => b.i === i),
        k = d ? 1 - (ms - d.start) / 850 : 0
      g.save()
      g.translate(u, v - 110 * k)
      g.rotate(-0.35 + k * 2)
      g.scale(1 + k, cos(tilt) * (1 + k))
      circle(0, 0, r * 2.55, '#72231fd9', '#f28a58', 2)
      circle(0, 0, r * 2.1, '#0000', '#e08b62')
      g.restore()
    }
    glow(u, v, r * 3.4, col + '9a')
    circle(u, v, r, '#152524', col, 1.8)
    circle(u, v, r * 0.54, col)
    if (i === selected || i === hover) circle(u, v, r * (2 + 0.16 * sin(t * 3)), '#ffffff16', col, 2)
    if (a?.holds.includes(i)) pin(x - 17, y, 74, '#7feacf')
    if (n) {
      for (let j = 0; j < n; j++) {
        let q = x + 35 + (j % 2) * 29,
          l = y - 6 - 19 * floor(j / 2),
          h = 27 * floor(j / 2)
        shadow(q, l, 22)
        solid(q, l, h, 28, 28, 29, black, 0.28, '#b6986c')
        solid(q, l, h + 29, 9, 9, 1, red, 0.28)
      }
      finish()
    }
    if (state.stickers[i]) {
      let d = decals.find((b) => b.i === i),
        q = project(x - 31, y - 25, d ? 240 * (1 - (ms - d.start) / 850) : 0)
      g.save()
      g.translate(q[0], q[1])
      g.rotate(-0.2)
      face(
        [
          [-10, -9],
          [10, -9],
          [10, 6],
          [0, 12],
          [-10, 6],
        ],
        '#2d6a60',
        '#f9d392',
      )
      g.fillStyle = '#ffd497'
      g.font = 'bold 14px Body'
      g.fillText('✓', 0, 5)
      g.restore()
    }
    labels.push([name, u, v + r + 4, f, i])
  }
  if (state.ch < 4 && !state.rem.includes('Walter Jack')) {
    let [x, y, h] = loc(a?.plane ?? 2, 'plane')
    plane(x - 60, y + 58, h + 6)
  }
  if (state.phase === 'setup')
    squad.forEach((name, i) => {
      let [, x, y] = hubs[B()[3]]
      pin(x - 35 + i * 43, y - 18, 104 + 14 * (i % 2), colors[i], name[0])
    })
  if (state.ch >= 4) pin(1370, 456, 77, '#529cdd')
  if (a)
    for (let j = 0; j < a.team.length; j++) {
      let p = a.team[j],
        [x, y, h] = loc(p.pos, 'move', j),
        offset = a.team.filter((b, k) => b.pos === p.pos && k < j).length * 37
      pin(x - 12 + offset, y - 17, h + 84, colors[j], p.name[0])
    }
  if (storm && a.flags.includes('drives'))
    layDrives(1320, 746, Math.max(-0.17, 1 - (ms - (a.drop || -2000)) / 700))
  let count = state.ch === 5 ? a?.boats || 0 : state.boats || 0
  if (!count && state.ch < 5) {
    boat(1168, 895, 2, 0.42)
    boat(1199, 854, 2, 0.42)
  }
  for (let j = 0; j < count; j++) {
    let k = j / 39,
      progress = clamp((ms - (a?.deploy || -5000) - (j % 5) * 95) / 800, 0, 1)
    let lifted = storm && j >= count - 5 ? 1 - progress : 0
    boat(
      1248 + k * 222 - 110 * lifted,
      924 - 74 * k + sin(k * 7) * 12 + ((j % 5) - 2) * 29 + 80 * lifted,
      4 + sin(t * 3 + j) * 2 + sin(lifted * PI) * 73,
      -0.33,
    )
  }
  if (storm && a?.jam) {
    for (let i = 0; i < 14; i++) {
      let x = 1240 + i * 14,
        y = 925 - i * 5
      face(
        [project(x, y + random() * 17), project(x + 18, y - random() * 20), project(x + 6, y + 4)],
        '#8df7ff',
      )
    }
  }
  for (let [name, x, y, f, i] of labels) {
    let fs = clamp(24 * f, W < 580 ? 10 : 13, 20)
    g.font = fs + 'px Tag'
    let txt = name.toUpperCase(),
      w = g.measureText(txt).width + 14
    x = clamp(x, w / 2 + 3, W - w / 2 - 3)
    g.fillStyle = i === selected ? '#edc17d' : '#08191aeb'
    g.beginPath()
    g.roundRect(x - w / 2, y, w, fs + 7, 3)
    g.fill()
    g.fillStyle = i === selected ? '#171f1b' : '#fff2cd'
    g.fillText(txt, x, y + fs + 1)
  }
  if (storm) {
    g.beginPath()
    for (let j = 0; j < 220; j++) {
      let x = (j * 123 - t * 110) % W,
        y = (j * 33 + t * 441) % H
      g.moveTo(x, y)
      g.lineTo(x - 7, y + 21)
    }
    g.strokeStyle = '#a2deff58'
    g.lineWidth = 1
    g.stroke()
  }
}
function nearest(e) {
  let b = canvas.getBoundingClientRect(),
    d = Infinity,
    id = -1
  hubs.forEach((p, i) => {
    let [x, y] = project(p[1], p[2]),
      v = hypot(e.clientX - b.left - x, e.clientY - b.top - y - 5)
    if (v < d && v < max(32, S * 70)) {
      id = i
      d = v
    }
  })
  return id
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  drag = {
    x: e.clientX,
    y: e.clientY,
    pan: zoom > 1.1 && !e.shiftKey,
    a: angle,
    b: tilt,
    u: panX,
    v: panY,
  }
}
canvas.onpointermove = (e) => {
  if (drag) {
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (drag.pan) {
      panX = clamp(drag.u + dx, -W * 0.9, W * 0.9)
      panY = clamp(drag.v + dy, -H * 0.9, H * 0.9)
    } else {
      angle = drag.a + dx * 0.004
      tilt = clamp(drag.b + dy * 0.004, 0.08, 1.14)
    }
    camera()
  } else {
    hover = nearest(e)
    canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab'
  }
}
canvas.onpointerup = (e) => {
  let i = nearest(e)
  if (drag && hypot(drag.x - e.clientX, drag.y - e.clientY) < 8 && i >= 0) hub(i)
  drag = null
}
canvas.onpointercancel = () => (drag = null)
function zoomBy(n) {
  if (n === 0) {
    angle = -0.034
    tilt = 0.47
    zoom = 1
    panX = panY = 0
  } else {
    zoom = clamp(zoom + n, 0.7, 2.6)
    if (zoom <= 1.1) panX = panY = 0
  }
  camera()
}
canvas.onwheel = (e) => {
  e.preventDefault()
  zoomBy(-signum(e.deltaY) * 0.12)
}
function signum(x) {
  return x > 0 ? 1 : -1
}
base.onload = paint
base.src = 'map.png'
wood()
new ResizeObserver(resize).observe($('space'))
// Frame a geographic area without losing the table's perspective.
function focusArea(x, y, z) {
  angle = -0.034
  tilt = 0.57
  zoom = z
  panX = panY = 0
  camera()
  let [u, v] = project(x, y)
  panX = W * 0.5 - u
  panY = H * 0.5 - v
  camera()
}
function layDrives(x, y, drop) {
  for (let j = 0; j < 3; j++) {
    let u = x + 42 * j,
      z = max(0, drop + j * 0.08) * 185
    shadow(u, y, 20)
    solid(u, y, z, 34, 50, 8, black, -0.1)
    solid(u, y, z + 8, 27, 30, 1, white, -0.1)
    solid(u + 9, y + 16, z + 8, 6, 4, 1, ['#8ffff8', '#8acfb8', '#53b09e'])
    finish()
  }
}
