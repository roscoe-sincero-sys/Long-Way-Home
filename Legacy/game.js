'use strict'
const saveKey = 'tlwh.table.1',
  initial = () => ({
    ch: 0,
    phase: 'setup',
    game: null,
    help: 4,
    marks: {},
    stickers: {},
    rem: [],
    torn: [],
    boxes: [],
    env: [],
    record: [],
    log: [],
    opened: [],
    facts: [],
    cards: {},
    attempt: 1,
    humans: 1,
    seats: 2,
    self: 6,
    days: 0,
    tally: 0,
    post: [],
    margins: [],
    packet: '',
    photos: 0,
    okay: 0,
    cans: 0,
    boats: 0,
    faith: 0,
  })
let state = initial(),
  sound = true,
  ac,
  noticeTimer,
  autoTimer,
  storage = true,
  squad = [],
  locked = false,
  form = '',
  inspecting = false
try {
  state = JSON.parse(localStorage.getItem(saveKey)) || initial()
} catch {
  storage = false
}
const A = () => state.game,
  C = () => state.ch + 1,
  B = () => chapters[state.ch],
  p = () => A().team[A().who],
  act = () => floor(state.ch / 3),
  threat = () => threats[act()],
  pad = (n) => String(n).padStart(2, '0')
const esc = (a) =>
  String(a)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const btn = (text, fn, cl = '', off = false) =>
    '<button class="' +
    cl +
    '" onclick="' +
    fn +
    '" ' +
    (off ? 'disabled' : '') +
    '>' +
    text +
    '</button>',
  row = (...args) => '<div class=row>' + args.join('') + '</div>',
  pill = (t) => '<span class=pill>' + t + '</span>',
  note = (t) => '<div class=note>' + t + '</div>',
  tag = (t) => '<small>' + t + '</small>',
  rule = '<div class=rule></div>',
  pgr = (n, m) => '<progress max="' + m + '" value="' + n + '"></progress>',
  grid = (t) => '<div class=grid>' + t + '</div>',
  go = (str, fn) => btn(str, fn, 'big')
const icons = {
  book: 'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  archive: 'M4 7V21H20V7M2 3H22V7H2ZM9 11H15',
  sound: 'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute: 'M3 9H7L12 4V20L7 15H3ZM16 9L22 15M16 15L22 9',
  menu: 'M3 6H21M3 12H21M3 18H21',
  plus: 'M4 12H20M12 4V20',
  minus: 'M4 12H20',
  reset: 'M3 10A9 9 0 1 1 5 18M3 4V10H9',
  orbit: 'M6 8L2 12L6 16M2 12C9 3 27 10 20 15Q17 18 11 17',
  users: 'M5 21V18Q5 13 12 13Q19 13 19 18V21M12 3A4 4 0 1 1 11.99 3',
  die: 'M4 4H20V20H4ZM8 8H8.2M12 12H12.2M16 16H16.2',
  flag: 'M5 21V3Q9 1 14 4L21 3V14Q17 16 12 13L5 14',
}
const icon = (k) =>
    '<svg viewBox="0 0 24 24" fill=none stroke="currentColor" stroke-linecap=round stroke-linejoin=round stroke-width=1.7><path d="' +
    icons[k] +
    '"/></svg>',
  ib = (k, label, fn, words = '') =>
    '<button aria-label="' +
    label +
    '" title="' +
    label +
    '" onclick="' +
    fn +
    '">' +
    icon(k) +
    words +
    '</button>'
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state))
  } catch {
    storage = false
  }
}
function tone(f = 275, h = 164, d = 0.14, vol = 0.045, type = 'sine') {
  if (!ac || !sound) return
  let o = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime
  o.type = type
  o.frequency.value = f
  o.frequency.exponentialRampToValueAtTime(h, t + d)
  v.gain.value = vol
  v.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(v)
  v.connect(ac.destination)
  o.start()
  o.stop(t + d)
}
document.addEventListener('pointerdown', () => {
  if (sound)
    try {
      ac ??= new AudioContext()
      ac.resume()
      tone(310, 90, 0.08)
    } catch {}
})
function notice(t) {
  $('notice').textContent = t
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($('notice').textContent = ''), 3200)
}
function log(t) {
  state.log.unshift('Ch ' + C() + ' · ' + t)
  state.log = state.log.slice(0, 450)
}
function dialog(k, title, body, mandatory = false) {
  document.querySelector('main').inert = true
  document.querySelector('header').inert = true
  clearTimeout(autoTimer)
  locked = mandatory
  $('shade').hidden = false
  $('shade').innerHTML =
    '<section role=dialog aria-modal=true>' +
    (mandatory ? '' : btn('×', 'closeBox()', 'close')) +
    tag(k) +
    '<h2>' +
    title +
    '</h2>' +
    body +
    '</section>'
}
function closeBox() {
  document.querySelector('main').inert = false
  document.querySelector('header').inert = false
  locked = false
  $('shade').hidden = true
  $('shade').innerHTML = ''
  schedule()
}
$('shade').onclick = (e) => {
  if (!locked && e.target === $('shade')) closeBox()
}
document.onkeydown = (e) => {
  if (e.key === 'Escape' && !locked) closeBox()
}
function animate(name, rip = false) {
  let el = $('fx')
  el.innerHTML = rip
    ? ('<div class=rip>' + esc(name) + '</div>').repeat(2) + '<div class=tray>Discard</div>'
    : '<div class=packet><i></i><b>' +
      esc(name) +
      '</b><em>' +
      esc(name === 'Three drives' ? 'Handheld chain' : B()[0]) +
      '</em></div>'
  tone(160, 490, 0.7, 0.06, 'triangle')
  clearTimeout(animate.t)
  animate.t = setTimeout(() => (el.innerHTML = ''), 1500)
}
function add(list, it) {
  if (!list.includes(it)) list.push(it)
}
function remember(...names) {
  for (let name of names) add(state.rem, name)
}
function tear(s) {
  add(state.torn, s)
  animate(s, true)
}
function sticker(i, s) {
  state.stickers[i] = [...new Set([...(state.stickers[i] || '').split(' · ').filter(Boolean), s])].join(
    ' · ',
  )
  stamp(i)
  log(hubs[i][0] + ' · ' + s)
}
function newRole() {
  let roster = B()[2].split(' ')
  state.seats = min(roster.length, max(state.humans === 4 ? 4 : 2, state.seats))
  state.humans = min(state.humans, state.seats)
  squad = roster.slice(0, state.seats)
}
function swap(i, v) {
  let j = squad.indexOf(v)
  if (j >= 0) squad[j] = squad[i]
  squad[i] = v
  render()
}
function setSeats(h, n) {
  state.humans = h
  state.seats = n
  newRole()
  render()
}
function setup() {
  let roster = B()[2].split(' '),
    n = roster.length
  if (squad.length !== state.seats) newRole()
  return (
    '<p>' +
    B()[6] +
    '</p>' +
    rule +
    row(tag('Human players'), pill('Local co-op')) +
    '<div class=row>' +
    [1, 2, 3, 4]
      .map((h) => btn(h, 'setSeats(' + h + ',' + max(2, h) + ')', h === state.humans ? 'on' : '', h > n))
      .join('') +
    '</div>' +
    row(
      tag('Seats at the table'),
      '<select aria-label="Total players" onchange="setSeats(state.humans,+this.value)">' +
        [2, 3, 4]
          .filter((j) => j >= state.humans && j <= n)
          .map(
            (j) =>
              '<option value=' +
              j +
              (j === state.seats ? ' selected' : '') +
              '>' +
              j +
              ' seats · ' +
              (j - state.humans) +
              ' CPU</option>',
          )
          .join('') +
        '</select>',
    ) +
    squad
      .map(
        (name, i) =>
          '<div class=line><span class=circle style="background:' +
          colors[i] +
          '">' +
          name[0] +
          '</span><select style="flex:1" aria-label="Seat ' +
          (i + 1) +
          '" onchange="swap(' +
          i +
          ',this.value)">' +
          roster
            .map(
              (r) =>
                '<option value="' +
                r +
                '" ' +
                (r === name ? 'selected' : '') +
                '>' +
                (full[r] || r) +
                '</option>',
            )
            .join('') +
          '</select>' +
          pill(i < state.humans ? 'P' + (i + 1) : 'CPU') +
          '</div>',
      )
      .join('') +
    '<div class=thin>' +
    powers[squad[0]] +
    '</div>' +
    rule +
    go(icon('flag') + (state.attempt === 2 ? 'Replay chapter' : 'Begin chapter'), 'start()') +
    row(btn('Chapter guide', 'guide()'), btn('Table record', 'recordView()')) +
    (state.ch < 11 ? btn('Solo · Glass House', 'soloAsk()', 'wide') : '')
  )
}
function header() {
  $('nav').innerHTML =
    ib('book', 'Rulebook', 'helpBook()', 'Rulebook') +
    ib('archive', 'Campaign record', 'recordView()', 'Record') +
    ib(sound ? 'sound' : 'mute', 'Audio', 'sound=!sound;header()') +
    ib('menu', 'Game menu', 'settings()')
  $('zoom').innerHTML =
    ib('minus', 'Zoom out', 'zoomBy(-.18)') +
    ib('plus', 'Zoom in', 'zoomBy(.18)') +
    ib('orbit', 'Turn map', 'angle+=.22;camera()') +
    ib('reset', 'Reset camera', 'zoomBy(0)')
  let a = A(),
    date = B()[1]
  if (C() === 4) date = 'Aug 7, 2025'
  if ([5, 6].includes(C())) date = month()
  if (C() === 9 && a) date = 2028 + min(6, a.turn)
  if (C() === 12 && a) date = 2040 + min(10, a.turn)
  $('date').innerHTML = state.phase === 'end' ? 2058 : date
  $('trail').innerHTML =
    btn('Help ' + state.help, 'helpBook()') +
    btn(threat() + ' ' + (a ? sum(a.risk) : 0), 'risks()') +
    btn('Breaches ' + (a?.breach || 0) + '/8', 'risks()')
}
function render() {
  save()
  header()
  let ch = B()
  let art =
    '<div class="banner ' +
    (A() ? 'compact' : '') +
    '" style="background-position:center,' +
    (state.ch % 3) * 50 +
    '% ' +
    [9, 37, 65, 93][floor(state.ch / 3)] +
    '%">' +
    tag('Act ' + ['I', 'II', 'III', 'IV'][act()] + ' &nbsp; / &nbsp; ' + acts[act()]) +
    '<h1>' +
    ch[0] +
    '</h1></div>'
  let body =
    state.phase === 'setup'
      ? setup()
      : state.phase === 'end'
        ? epilogue()
        : state.phase === 'report'
          ? report()
          : turnPanel()
  $('rail').innerHTML =
    art +
    '<div class=in>' +
    row(
      tag('Chapter ' + pad(C()) + ' &nbsp; / &nbsp; 12'),
      pill(state.attempt === 2 ? 'Second try' : ch[1]),
    ) +
    body +
    (!storage ? note('Saving is unavailable. Export your record from the menu.') : '') +
    '</div>'
  if (A() && state.phase === 'play' && A().modal) gate()
  schedule()
}
function sum(arr) {
  return arr.reduce((a, b) => a + b, 0)
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const range = (n) => Array.from({ length: n }, (_, i) => i),
  sites = () => range(hubs.length)
function start() {
  selected = B()[3]
  zoomBy(0)
  let n = C(),
    th = B()[4] || 'PAWG',
    home = selected
  let team = squad.map((name, i) => ({
    name,
    pos: home,
    hand: range(3).map((_, j) => th[(i * 2 + j) % th.length]),
    count: 0,
    used: false,
  }))
  let turns = B()[5] - (n === 6 ? min(5, state.lostDays || 0) : 0)
  let setbacks = turns <= 7 ? 1 : turns <= 13 ? 2 : 3,
    deck = range(turns * 2 - state.help - setbacks).map((j) => th[j % th.length])
  deck.push(...range(state.help).map((j) => '+' + ((j + n) % cards.length)))
  if (n >= 6) team[0].hand.push('+17')
  shuffle(deck)
  for (let j = 0; j < setbacks; j++) deck.splice(floor((deck.length / setbacks) * (j + 0.32)), 0, '!')
  let a = (state.game = {
    team,
    turn: 0,
    who: 0,
    ap: 4,
    turns,
    deck,
    risk: sites().fill(0),
    draw: shuffle(sites()),
    used: [],
    breach: 0,
    rate: 1,
    holds: [],
    filed: [],
    track: 0,
    work: 0,
    modal: 'intro',
    plane: 2,
    level: 0,
    flags: [],
    notes: [],
    round: 0,
    last: '',
    fear: 0,
    peek: false,
    free: false,
    checks: [],
    routine: [],
    marked: false,
    boats: 0,
    diesel: 5,
    rest: 4,
    jam: false,
    swim: 0,
    noise: 0,
    expo: 0,
    self: state.self,
    write: 0,
    invite: 0,
    clocks: 0,
    okay: state.okay,
    seed: 12,
    cans: 0,
    recorded: 0,
    food: [],
    stamps: [],
    steps: [],
    deal: 0,
  })
  state.phase = 'play'
  ;[4, 7, 8, 13, 15, 10].forEach((h, i) => (a.risk[h] = i < 2 ? 2 : 1))
  Object.keys(state.marks).forEach((i) => (a.risk[i] = max(1, a.risk[i])))
  if (n === 3 && state.esther !== false) team[0].hand.push('+0')
  if (n === 4 && state.extra) for (let h of [0, 2, 3, 17]) a.risk[h] = min(3, a.risk[h] + 2)
  if (n === 5) {
    state.cards.Elena = 'Written objection'
    state.post = pc.slice(0, 12)
    state.margins = []
    state.days = state.tally = 0
    state.self = a.self = 6
    for (let j = 0; j < (state.tape || '').length; j++) team[0].hand.push('?A')
  }
  if (n === 6) {
    a.self = state.searchSelf ?? 6
    state.tally = state.baseTally || 0
    state.days = 325
    state.margins = state.margins.slice(0, state.baseMargins || 0)
  }
  if (n === 7) {
    a.self = 6
    state.cards.Ray =
      'Candidate · 3 appearance scars · Curtain · ' + (state.fear || 0) + ' Feared · Hank’s pause'
    add(state.env, 6)
  }
  if (n === 8) {
    a.forms = ['Accounts', 'License', 'Phone']
    a.level = state.self >= 5 ? 1 : 0
  }
  if (n === 9) a.expo = state.pending || 0
  if (n === 12) team.forEach((q) => q.hand.push('+15'))
  if (n === 11) {
    a.expo = state.photos
    a.shield = state.stickers[3]?.includes('Treaty') ? 1 : 0
  }
  let box = [0, 2, 3, 0, 5, 6, 7, 8, 9, 0, 10, 11][state.ch]
  if (box) add(state.boxes, box)
  if (n === 4) add(state.env, 2)
  if (n === 2) state.post = [4748]
  if (n === 12) a.seed = 12
  a.baseSelf = a.self
  log('Attempt ' + state.attempt + ' · ' + B()[0])
  render()
  if (unlock[state.ch]) animate(unlock[state.ch].split(' · ')[0])
}
function goal() {
  let a = A(),
    n = C(),
    files = [...B()[4]].every((k) => a.filed.includes(k))
  return (
    files &&
    [
      true,
      a.track >= 4,
      a.checks.length >= 2,
      a.track >= 6,
      state.days === 325 && a.self > 0,
      state.days === 402 && a.boats === 40 && a.noise >= 8 && a.swim >= 8,
      a.turn >= 10 && a.self > 2 && a.write >= 4,
      a.track >= 5 && a.turn >= 3 && !!state.packet,
      a.turn >= 7 && a.track >= 4 && a.expo < 5,
      a.track >= 4 && a.turn >= 3,
      a.track >= 12,
      a.turn >= 11 && a.track >= 40 && a.cans >= 5,
    ][n - 1]
  )
}
function stats() {
  let a = A(),
    n = C(),
    f = B()[4]
  let text = [
    '',
    '',
    a.track + ' / 4 plots · Esther, co-author',
    a.checks.length + ' / 2 independent checks',
    'N4471R'.slice(0, a.track).padEnd(6, '–') + ' · ' + a.level + '/3 pass',
    12 - a.filed.length * 3 + ' islands · ' + a.fear + ' Feared · Self ' + a.self,
    a.swim < 8
      ? 'Swim ' + a.swim + '/8 · ' + (a.swim < 4 ? 'Count together' : 'Reach Billie’s light')
      : a.boats + '/40 boats · Noise ' + a.noise + '/8 · Diesel ' + a.diesel + ' · Sleep ' + a.rest,
    a.turn * 2 + '/20 days · Self ' + a.self + ' · ' + a.write + ' write-ins',
    a.track +
      '/5 tasks · ' +
      (state.packet ? 'Packet written' : 'Packet blank') +
      (a.turn < 3 ? ' · Evidence after turn 3' : ''),
    a.track + '/4 surveys · Exposure ' + a.expo,
    a.track + '/4 tasks · ' + (a.turn < 3 ? 'End turn three for the call' : 'The chair stays empty'),
    a.track + '/12 minutes · ' + a.okay + ' Okay · ' + a.expo + ' cameras',
    a.track + '/40 acres · ' + a.seed + ' ears · ' + a.cans + ' cans',
  ][n]
  return (
    (f
      ? '<div class=row>' +
        [...f]
          .map((k) =>
            btn(
              (a.filed.includes(k) ? '✓ ' : '') +
                threads[k] +
                ' ' +
                (a.filed.includes(k) ? '' : p().hand.filter((v) => v === k).length + '/' + need(k)),
              "filePanel('" + k + "')",
              a.filed.includes(k) ? 'on' : '',
            ),
          )
          .join('') +
        '</div>'
      : '') + (text ? note(text) : '')
  )
}
function need(k) {
  return (p().name === 'Ray' && k === 'P') || (p().name === 'Brandon' && !p().used) ? 4 : 5
}
function turnPanel() {
  let a = A(),
    q = p(),
    cpu = a.who >= state.humans
  return (
    '<div class=line><span class=circle style="background:' +
    colors[a.who] +
    '">' +
    q.name[0] +
    '</span><div><h3>' +
    (full[q.name] || q.name) +
    '</h3><div class=thin>' +
    hubs[q.pos][0] +
    ' · ' +
    (cpu ? 'Computer' : 'Player ' + (a.who + 1)) +
    '</div></div>' +
    btn('Hand ' + q.hand.length, 'hand()') +
    '</div>' +
    row(
      tag('Turn ' + (a.turn + 1) + ' / ' + a.turns),
      '<div>' +
        range(4)
          .map((i) => '<span class="dot ' + (i < a.ap ? 'lit' : '') + '"></span>')
          .join('') +
        '</div>',
    ) +
    stats() +
    chapterTrack() +
    btn(
      'Chapter task · ' +
        [
          'Election',
          'Survey',
          'Review',
          'Flight',
          'Search',
          'Rescue',
          'Consent',
          'Saturdays',
          'Ranch',
          'Birthday',
          'Rally',
          'Harvest',
        ][state.ch],
      'taskPanel()',
      'big',
      cpu,
    ) +
    grid(
      [
        ['Travel', 'travel()'],
        ['Clear ' + a.risk[q.pos], 'clearRisk()', !a.risk[q.pos]],
        ['Share', 'share()'],
        ['File', 'filePanel()'],
        ['Hold hub', 'hold()', a.holds.includes(q.pos)],
        ['Keep count', 'countDay()', a.marked],
      ]
        .map(([w, u, b]) => btn(w, u, '', cpu || !!b))
        .join(''),
    ) +
    row(
      btn('Team', 'teamView()'),
      btn('Guide', 'guide()'),
      btn(cpu ? 'Run CPU' : 'End turn', cpu ? 'bot()' : 'endTurn()'),
    ) +
    '<div class=thin>' +
    esc(a.last || powers[q.name]) +
    '</div>' +
    rule +
    row(tag('Draw ' + a.deck.length), tag('Threat rate ' + a.rate)) +
    btn('Latest events', 'historyView()', 'wide')
  )
}
function isHuman() {
  return state.phase === 'play' && !A().modal && A().who < state.humans
}
function spend(msg, cost = 1) {
  let a = A()
  closeBox()
  a.ap = max(0, a.ap - cost)
  a.last = msg
  log(msg)
  tone(250, 430)
  if (msg) notice(msg)
  if (goal() && ![7, 9, 12].includes(C())) return finishGame(true)
  if (!a.ap) return endTurn()
  render()
}
function clearRisk() {
  let a = A(),
    i = p().pos
  if (!a.risk[i]) return
  a.risk[i] = max(0, a.risk[i] - (p().name === 'Vincent' && i === 6 ? 2 : 1))
  spend('Cleared ' + hubs[i][0])
}
function hold() {
  let a = A(),
    i = p().pos
  if (a.holds.includes(i)) return
  a.holds.push(i)
  stamp(i)
  spend('Station posted at ' + hubs[i][0])
}
function countDay() {
  let a = A()
  if (a.marked) return
  a.marked = true
  p().count++
  spend('Count entered · ' + p().name, p().name === 'Shane' ? 0 : 1)
}
function routes(q) {
  let l = [...links[q.pos]]
  if (q.name === 'Luke') for (let h of [...l]) l.push(...links[h])
  if (q.name === 'Walter' && [0, 2, 3, 17].includes(q.pos)) l.push(0, 2, 3, 17)
  return [...new Set(l)].filter((i) => i !== q.pos)
}
function move(i, j = A().who, jump = false) {
  let a = A(),
    q = a.team[j]
  if (jump)
    q.hand.splice(
      q.hand.findIndex((k) => k[0] === '+'),
      1,
    )
  fly(q.pos, i, 'move', j)
  q.pos = selected = i
  if (q.name === 'Walter') {
    fly(a.plane, i)
    a.plane = i
  }
  if (q.name === 'Luke') a.peek = true
  spend(
    q.name + ' · ' + hubs[i][0] + (q.name === 'Luke' ? ' · Next threat ' + hubs[nextRisk()][0] : ''),
    jump ? 0 : 1,
  )
}
function travel(j = A().who, jump = false) {
  let q = A().team[j],
    l = jump ? sites().filter((i) => i !== q.pos) : j !== A().who ? links[q.pos] : routes(q)
  dialog(
    'Travel · ' + q.name,
    hubs[q.pos][0],
    '<p>' +
      (jump ? 'Spend one Help to jump for free.' : 'Take a highlighted connection for one action.') +
      '</p>' +
      grid(
        l
          .map((i) =>
            btn(hubs[i][0] + (desks.includes(i) ? ' ◆' : ''), 'move(' + i + ',' + j + ',' + jump + ')'),
          )
          .join(''),
      ) +
      (q.hand.some((k) => k[0] === '+') && !jump
        ? row(btn('Use Help to jump', 'travel(' + j + ',true)'), '')
        : ''),
  )
}
function transfer(i, j, k) {
  let a = A()
  a.team[j].hand.push(a.team[i].hand.splice(k, 1)[0])
  spend('Lead shared with ' + a.team[j].name)
}
function share() {
  let a = A(),
    q = p(),
    h = ''
  for (let [j, b] of a.team.entries())
    if (b !== q && (q.pos === b.pos || [q.name, b.name].includes('Sam'))) {
      h += '<p>' + b.name + ' · ' + hubs[b.pos][0] + '</p>'
      for (let [u, v, label] of [
        [a.who, j, 'Give'],
        [j, a.who, 'Take'],
      ])
        h +=
          '<div class=actions>' +
          [...new Set(a.team[u].hand.filter((k) => threads[k]))]
            .map((k) =>
              btn(
                label + ' ' + threads[k],
                'transfer(' + u + ',' + v + ',' + a.team[u].hand.indexOf(k) + ')',
              ),
            )
            .join('') +
          '</div>'
    }
  if (C() === 6 && a.swim >= 8 && !a.radio)
    return dialog(
      'Ruth’s rule',
      'Handheld relay',
      '<p>Say the boat you are calling first, then your own name. During interference the card travels by handheld.</p>' +
        go('Billie, this is ' + q.name, 'A().radio=true;share()'),
    )
  dialog(
    'One action',
    'Share a Lead',
    h || '<p>Meet another player at this hub. Sam can exchange Leads from anywhere.</p>',
  )
}
function filePanel(k) {
  let a = A(),
    q = p(),
    t = k ? [k] : [...B()[4]]
  dialog(
    'One action · Desk required',
    'Prove a thread',
    '<p>File matching Leads from your hand at a teal Desk. Share with your teammates to collect a set.</p>' +
      (!desks.includes(q.pos) ? note('Travel to a Desk first.') : '') +
      t
        .map((v) => {
          let n = q.hand.filter((z) => z === v).length
          return row(
            threads[v] + ' · ' + n + ' / ' + need(v),
            btn(
              a.filed.includes(v) ? 'Proved' : 'File',
              "fileLead('" + v + "')",
              '',
              !isHuman() || n < need(v) || a.filed.includes(v) || !desks.includes(q.pos),
            ),
          )
        })
        .join('') +
      (!t.length ? note('This chapter uses tasks. Spend pairs of Leads to call for Help.') : '') +
      btn('Open hand', 'hand()'),
  )
}
function fileLead(k) {
  let a = A(),
    q = p(),
    n = need(k)
  for (let j = 0; j < n; j++) q.hand.splice(q.hand.indexOf(k), 1)
  a.filed.push(k)
  if (q.name === 'Brandon') q.used = true
  sticker(q.pos, threads[k] + ' proved')
  spend(threads[k] + ' proved at ' + hubs[q.pos][0])
}
function playerDraw() {
  let a = A(),
    q = p(),
    drawn = []
  for (let j = 0; j < 2; j++) {
    if (!a.deck.length) break
    let k = a.deck.pop()
    if (k === '!' && ['Delia', 'Eleanor'].includes(q.name) && !q.used) {
      q.used = true
      k = 'P'
      log(q.name + ' stopped a Setback')
    }
    if (k === '!') {
      a.rate = min(4, a.rate + 1)
      nextRisk()
      let j = a.draw.findIndex((i) => !a.risk[i])
      let i = a.draw.splice(max(0, j), 1)[0] ?? 0
      for (let x = 0; x < 3; x++) land(i, new Set())
      a.draw.unshift(i)
      a.draw.push(...shuffle(a.used))
      a.used = []
      drawn.push('Setback · ' + hubs[i][0])
      continue
    }
    if (C() === 5 && threads[k] && random() < 0.34) k = '?' + k
    q.hand.push(k)
    drawn.push(cardName(k))
  }
  return drawn
}
function cardName(k) {
  return k.startsWith('+')
    ? 'Help · ' + cards[+k.slice(1)]
    : k.startsWith('?')
      ? 'Known · ' + threads[k[1]]
      : threads[k]
}
function hand() {
  let q = p(),
    a = A(),
    l = q.hand.filter((k) => threads[k])
  dialog(
    'Active hand · ' + q.name,
    'Lead cards',
    Object.entries(threads)
      .map(([k, v]) => row(v, pill(l.filter((w) => w === k).length + (C() === 5 ? ' provable' : ''))))
      .join('') +
      q.hand
        .map((k, j) =>
          k[0] === '?'
            ? row(cardName(k), btn('Verify', 'verify(' + j + ')', '', !isHuman()))
            : k[0] === '+'
              ? row(cardName(k), btn('Play Help', 'helpCard(' + j + ')', '', !isHuman()))
              : '',
        )
        .join('') +
      (C() === 5
        ? note(
            a.fear +
              ' Feared · Never file these. Verify Known cards for one action. Elena verifies freely.',
          )
        : '') +
      (isHuman()
        ? '<div class=actions>' +
          btn('Trade 2 Leads for Help', 'trade()', '', l.length < 2) +
          btn('Your ability', 'ability()') +
          '</div>'
        : ''),
  )
}
function verify(j) {
  let q = p()
  q.hand[j] = q.hand[j][1]
  spend('Verified ' + threads[q.hand[j]], q.name === 'Elena' ? 0 : 1)
}
function trade() {
  let h = p().hand
  for (let j = 0; j < 2; j++)
    h.splice(
      h.findIndex((k) => threads[k]),
      1,
    )
  h.push('+' + floor(random() * cards.length))
  spend('Two Leads exchanged for Help')
}
function helpCard(j) {
  dialog(
    'Free action',
    cardName(p().hand[j]),
    '<p>Discard to remove all threats from a hub or jump to any place.</p>' +
      btn('Travel anywhere', 'travel(A().who,true)') +
      rule +
      grid(
        sites()
          .filter((i) => A().risk[i])
          .map((i) => btn(hubs[i][0] + ' ×' + A().risk[i], 'useHelp(' + j + ',' + i + ')'))
          .join(''),
      ),
  )
}
function useHelp(j, i) {
  p().hand.splice(j, 1)
  A().risk[i] = 0
  spend('Help reached ' + hubs[i][0], 0)
}
function nextRisk() {
  let a = A()
  if (!a.draw.length) {
    a.draw = shuffle(a.used)
    a.used = []
  }
  return a.draw.at(-1) ?? 0
}
function land(i, seen) {
  let a = A()
  if (a.empty || a.breach >= 8 || seen.has(i) || a.holds.includes(i)) return
  if (a.risk[i] < 3) {
    a.risk[i]++
    if (sum(a.risk) >= 40) a.empty = true
    return
  }
  seen.add(i)
  a.breach++
  state.marks[i] = (state.marks[i] || 0) + 1
  stamp(i)
  log('Breach · ' + hubs[i][0])
  for (let j of links[i]) land(j, seen)
}
function endTurn() {
  let a = A(),
    n = C(),
    drawn = playerDraw(),
    where = []
  for (let j = 0; j < a.rate; j++) {
    let i = nextRisk()
    a.draw.pop()
    a.used.push(i)
    if (a.ida) {
      a.ida = false
      log('Threat canceled')
    } else land(i, new Set())
    where.push(hubs[i][0])
  }
  a.last = p().name + ' drew ' + drawn.join(', ') + '. ' + threat() + ' · ' + where.join(', ')
  log(a.last)
  a.turn++
  if (n === 2) state.post = pc.slice(0, min(12, 1 + a.turn * 3))
  if (n === 5) {
    a.fear++
    if (a.turn === 3) {
      add(state.env, 3)
      animate('Envelope 3')
      state.cards.Luke = 'Saw the curtain'
      state.cards.Ray = 'The Curtain'
    }
    if (a.turn === 9) state.post = pc.slice()
  }
  if (n === 6) {
    a.rest = max(0, a.rest - 1)
    if (a.boats && a.rest === 0) {
      a.boats = max(0, a.boats - 3)
      a.last += ' Relief overdue. Three boats left.'
    }
    if (a.boats >= 15 && !a.flags.includes('relay')) a.jam = true
  }
  if (n === 7) {
    if (a.turn === 5) {
      let h = a.team.find((q) => q.name === 'Hank')
      if (h) {
        h.name = B()[2]
          .split(' ')
          .find((v) => !a.team.some((q) => q.name === v))
        log('Hank walks out. ' + h.name + ' takes his place.')
      }
    }
    if (a.turn === 4) {
      a.risk.fill(0)
      log('Whitehorse’s finding clears the board')
    }
    if (!a.protected) a.self = max(0, a.self - 1)
    a.protected = false
    a.answered = false
  }
  if (n === 8 && a.turn === 3) {
    add(state.env, 8)
    add(state.env, 5)
    animate('Envelope 8')
  }
  if (n === 9) {
    a.expo += max(0, 1 + (a.risk[6] > 1 ? 1 : 0) - a.clocks)
    a.clocks = 0
  }
  if (n === 10 && a.turn === 3) {
    a.last = '4:45 PM · He is not coming today.'
    log(a.last)
  }
  if (n === 11 && a.expo > 0) {
    a.expo--
    if (a.okay) a.okay--
    else a.last += ' A photographer waits at the gate.'
  }
  if (n === 12) {
    if (a.turn === 11 && a.track === 36) {
      a.track = 40
      log('Students finished four acres')
    }
    if (!a.saved && a.turn <= 10) a.seed = max(0, a.seed - 1)
    a.saved = false
    a.sown = false
    if (a.turn === 3) {
      tear('Seed packet')
      state.packet = ''
      state.cards.Sage = 'Open door removed'
    }
    if (a.turn === 8) state.post = state.post.filter((v) => v !== 2191)
  }
  let next = floor((a.turn * 9) / a.turns)
  if (next > a.recorded) {
    a.recorded = next
    a.last = B()[8].split('|')[min(8, next - 1)] + ' ' + a.last
    log(B()[8].split('|')[min(8, next - 1)])
  }
  a.who = (a.who + 1) % a.team.length
  a.ap = 4
  a.peek = false
  a.radio = false
  a.free = false
  if (!a.who) a.round++
  if ((n === 5 && state.days < 325) || (n === 6 && state.days < 402)) {
    a.modal = 'glass'
    a.routine = []
    render()
    return
  }
  nextTurn()
}
function nextTurn() {
  let a = A()
  a.marked = false
  a.modal = ''
  selected = p().pos
  if (a.empty || a.breach >= 8) return finishGame(false)
  if (goal()) return finishGame(true)
  if (a.empty || a.breach >= 8 || !a.deck.length || a.turn >= a.turns) return finishGame(false)
  render()
  $('rail').scrollTop = 0
}
const taskNames = [
  '',
  'Poll the precincts',
  'Plant survey',
  'Watershed review',
  'Clarence Strait',
  'Third column',
  'Halcyon Key',
  'Square ground',
  'The courtyard',
  'Promise-keepers',
  'Birthday list',
  'The soundboard',
  'Blue corn',
]
function taskPanel() {
  let a = A(),
    n = C(),
    h = '',
    q = p(),
    b = (s, k, off = false) => btn(s, "task('" + k + "')", '', off),
    x = a.track
  if (n === 1)
    h =
      '<p>Build sets at the Phoenix Desk. Use a precinct visit to find one missing Lead. You can also Share with someone here.</p>' +
      grid([...B()[4]].map((k) => b('Find ' + threads[k], k, a.filed.includes(k))).join(''))
  if (n === 2)
    h =
      note('Face down · Nobody’s business. Esther co-authors only the public plots.') +
      b('Survey with Esther', 'plot', x >= 4 || ![0, 2, 3, 17].includes(q.pos)) +
      '<p>Survey from any Alaska hub. Sage can choose between two field notes. No restricted names are revealed.</p>'
  if (n === 3)
    h =
      note('Burial Ground · Sealed. No inspection permitted.') +
      b('Sign recheck', 'sign', a.checks.includes(q.name)) +
      '<p>Signed by ' +
      (a.checks.join(' and ') || 'nobody yet') +
      '. Two seats must sign. The treaty injunction stays on the map.</p>' +
      b('Ask Ida · cancel next threat', 'ida', a.free)
  if (n === 4)
    h =
      '<div class=paper>' +
      range(6)
        .map((i) => (i < x ? 'N4471R'[i] : '□'))
        .join(' &nbsp; ') +
      '</div>' +
      b(
        ['Match throttle & altitude', 'Switch on landing light', 'Read to tower', 'Read again'][a.level],
        'flight',
      ) +
      note(
        'Four actions per tile. Luke may check the voice by satellite at the price of the rest of this turn.',
      ) +
      b('Check voice', 'voice', a.flags.includes('voice') || !a.team.some((q) => q.name === 'Luke'))
  if (n === 5)
    h =
      note(
        'Tape · ' +
          (state.tape || 'No usable tiles') +
          '<br>Known cards need verification. Feared cards cannot be filed.',
      ) +
      btn('Review columns', 'hand()') +
      b('Danny · preview threat', 'peek', a.peek) +
      grid(
        ['A', 'P', 'W']
          .map((k, j) =>
            b(['Mobile fuel log', 'Panama wire', 'Supply barges'][j], k, a.filed.includes(k)),
          )
          .join(''),
      ) +
      '<p>These investigations yield Known Leads. Sage’s player acts after every turn. Beforehand use Keep count once to record that interval.</p>'
  if (n === 6) {
    let steps = [
      'Stroke one',
      'Stroke two',
      'Stroke three',
      'Stroke four',
      'Wait out the patrol',
      'Show the ring',
      'Pass the drive',
      'Reach Billie’s light',
    ]
    h =
      a.swim < 8
        ? note(
            'Match Hank’s pace. Count aloud with your group. The numerical beats stand in for his stroke count.',
          ) +
          b(steps[a.swim], 'swim') +
          pgr(a.swim, 8)
        : note(
            'Vernon’s three drives are with the journalists. Five trawlers join per deployment. Keep rest above zero at turn end. Each lit group adds Noise.',
          ) +
          grid(
            b('Deploy five', 'boats', a.jam || !a.diesel || a.boats >= 40) +
              b('Refuel', 'fuel') +
              b('Rotate relief', 'rest') +
              b('Handheld chain', 'relay', !a.jam),
          ) +
          (a.jam
            ? note(
                'Radio jammed · Call the receiving boat first, then identify yourself. Form the handheld chain.',
              )
            : '') +
          pgr(a.boats, 40) +
          b('Put boats on camera', 'noise', !a.boats || a.jam)
  }
  if (n === 7)
    h =
      '<div class=paper>' +
      [
        'May we quote the letter?',
        'Can we bring a reporter to the dock?',
        'May we print your name?',
        'May we use the family photograph?',
        'Will you stand with me?',
        'Can we share the field notes?',
        'May we publish your reply?',
        'Can we add you to the statement?',
        'May the camera stay?',
        'Will you come to the count?',
      ][a.turn] +
      '</div>' +
      note(
        'Ask Sage before acting. A yes earns a write-in. No protects her Self. Not yet returns the request. Tina’s campaign takes a sentence at turn end unless you protect it.',
      ) +
      grid(
        b('Yes · write-in', 'yes', a.answered) +
          b('No · protect', 'no') +
          b('Not yet', 'later') +
          b('Return a sentence', 'return'),
      ) +
      b('Tear up statement', 'statement', state.torn.includes('Campaign statement'))
  if (n === 8)
    h =
      note(
        'Completed · ' +
          (a.steps.join(', ') || 'None yet') +
          '<br>Saturday effort · ' +
          a.level +
          ' / ' +
          (state.match ? 2 : 4),
      ) +
      grid(
        b(a.forms[0] || 'Forms done', 'form', a.checks.length === 3) +
          b('Not yet · defer', 'later') +
          b('Log courtyard', 'garden', a.steps.includes('Courtyard')) +
          b('Type page', 'page', a.steps.includes('Page') || a.turn < 3),
      ) +
      '<p>Elena’s photographs return the margins in turn three. ' +
      esc(a.turn >= 3 ? state.margins[0] || '' : '') +
      '</p>' +
      btn(state.packet ? 'Read seed packet' : 'Write three lines', 'packet()')
  if (n === 9)
    h =
      note(
        'Each year costs one Exposure, two if the ranch has multiple Rumors. A promise-keeper absorbs one. This year · ' +
          a.clocks,
      ) +
      grid(b('Invite keeper', 'keeper', a.clocks >= 2) + b('Survey Tongass', 'plot', x >= 4)) +
      btn('Section fourteen', 'section14()', '', !!a.struck)
  if (n === 10)
    h =
      note(
        'Choose a task, then spend three actions on it. ' +
          (a.job || 'No task selected') +
          ' · ' +
          a.level +
          '/3',
      ) +
      grid(
        ['Cake', 'Good shirts', 'Fire pit', 'Drawing']
          .map((k) => b(k, k, a.steps.includes(k) || (!!a.job && k !== a.job)))
          .join(''),
      )
  if (n === 11)
    h =
      note(
        'The microphone is cut at four and eight minutes. ' +
          a.shield +
          ' council protections remain. Cameras use one Okay per turn. ' +
          (state.stickers[3] ? 'Cedar Narrows backed the appeal.' : ''),
      ) +
      grid(
        b('Read one minute', 'read', [4, 8].includes(x) && !a.shield) +
          b('Hold soundboard', 'mic') +
          b('Spend Okay', 'okay', !a.okay),
      ) +
      pgr(x, 12) +
      note(
        'Convoy · ' +
          ['Onondaga consensus', 'Seminole letter', 'Village vote', 'Tesuque rally'][
            min(3, floor(a.turn / 2))
          ],
      )
  if (n === 12)
    h =
      note(
        'Plant three seeds to a hole each year, then save seed. ' +
          (a.sown ? 'Four acres planted this season.' : a.level + ' / 3 seeds') +
          ' ' +
          (a.saved ? 'Harvest saved.' : ''),
      ) +
      grid(
        b(
          ['For the crows', 'For the ground', 'One to grow'][a.level] || 'Sow',
          'plant',
          a.sown || !a.seed || x >= 40 || a.turn >= 10,
        ) + b('Save this fall', 'save', !a.sown || a.saved || a.seed < 1),
      ) +
      note('Year eleven belongs to the students. Leave the last four acres for them if needed.')
  if ([2, 3].includes(n))
    h +=
      rule + grid([...B()[4]].map((k) => b('Research ' + threads[k], k, a.filed.includes(k))).join(''))
  dialog(
    'Chapter ' + pad(n) + ' · ' + a.ap + ' actions',
    taskNames[n],
    '<p>' + B()[6] + '</p>' + stats() + h + rule + btn('Back to table', 'closeBox()', 'wide'),
  )
}
function task(k) {
  let a = A(),
    q = p(),
    n = C(),
    msg = k,
    cost = 1
  if (threads[k]) {
    q.hand.push((n === 5 ? '?' : '') + k)
    msg = threads[k] + (n === 5 ? ' · Known' : ' Lead')
  } else
    switch (k) {
      case 'plot':
        if (q.name === 'Sage' && isHuman())
          return dialog(
            'Choose one field note',
            'Survey',
            grid(
              ['Estuary sedge', 'Cedar grove']
                .map((v, i) => btn(v, 'task("plantnote' + i + '")'.replaceAll('"', "'")))
                .join(''),
            ),
          )
        a.track++
        msg = 'Plot ' + a.track + ' surveyed'
        break
      case 'plantnote0':
      case 'plantnote1':
        a.track++
        msg = k.endsWith('0') ? 'Estuary sedge' : 'Cedar grove'
        a.notes.push(msg)
        break
      case 'sign':
        add(a.checks, q.name)
        msg = q.name + ' checked the survey'
        break
      case 'ida':
        a.free = true
        a.ida = true
        msg = 'Question set aside'
        break
      case 'flight':
        a.level++
        msg = ['', 'Alongside', 'Landing light on', 'First reading', 'Recorded'][a.level]
        if (a.level === 4) {
          a.level = 0
          msg += ' · ' + 'N4471R'[a.track++]
          tone(620, 870)
        }
        fly(a.plane, a.plane === 2 ? 0 : 2)
        a.plane = a.plane === 2 ? 0 : 2
        break
      case 'voice':
        a.flags.push('voice')
        a.level = 3
        cost = a.ap
        msg = 'Voice checked · reading primed'
        break
      case 'peek':
        a.peek = true
        cost = 0
        msg = 'Next threat · ' + hubs[nextRisk()][0]
        break
      case 'swim':
        a.swim++
        msg = 'Hank · ' + a.swim + '/8'
        tone(240, 360)
        if (a.swim === 8) {
          a.modal = 'stop'
          a.ap--
          log(msg)
          render()
          return
        }
        break
      case 'boats':
        a.deploy = performance.now()
        a.boats = min(40, a.boats + 5)
        a.diesel--
        a.noise++
        msg = a.boats + ' stations lit'
        if (a.boats === 40) sticker(11, 'Forty-mile corridor')
        break
      case 'fuel':
        a.diesel = 5
        msg = 'Tanks filled'
        break
      case 'rest':
        a.rest = 5
        msg = 'Relief crews on deck'
        break
      case 'relay':
        a.jam = false
        add(a.flags, 'relay')
        msg = 'Billie, this is ' + q.name + ' · handhelds linked'
        break
      case 'noise':
        a.noise++
        msg = 'The cameras are rolling'
        break
      case 'yes':
        a.answered = true
        a.write++
        msg = 'Write-in recorded'
        break
      case 'no':
        a.protected = true
        msg = 'Sage’s words protected'
        break
      case 'later':
        if (n === 8 && a.forms.length > 1) {
          a.effort ??= {}
          a.effort[a.forms[0]] = a.level
          a.forms.push(a.forms.shift())
          a.level = a.effort[a.forms[0]] || 0
        }
        cost = 0
        msg = 'Deferred without cost'
        break
      case 'return':
        a.self = min(9, a.self + 1)
        msg = 'Sentence restored'
        break
      case 'statement':
        tear('Campaign statement')
        add(state.env, 7)
        a.self++
        msg = 'Square ground'
        break
      case 'form':
        if (++a.level >= (state.match ? 2 : 4)) {
          let name = a.forms[0]
          a.forms.shift()
          a.checks.push(name)
          a.steps.push(name)
          a.level = a.effort?.[a.forms[0]] || 0
          a.track++
        }
        msg = 'Saturday · ' + a.checks.length + ' complete'
        break
      case 'garden':
        a.steps.push('Courtyard')
        a.notes.push('Beans emerged turn ' + (a.turn + 1))
        a.track++
        msg = 'Bean emergence logged'
        break
      case 'page':
        a.steps.push('Page')
        a.track++
        msg = 'First field guide page typed'
        break
      case 'keeper':
        a.clocks++
        msg = ['Jim Harjo', 'Luke', 'Hank', 'Clan elders', 'Chinle'][a.turn % 5] + ' at the gate'
        break
      case 'read':
        if ([4, 8].includes(a.track) && !a.shield) {
          notice('Hold the soundboard before continuing')
          return
        }
        if ([4, 8].includes(a.track)) a.shield--
        a.track++
        msg = 'Minute ' + a.track
        break
      case 'mic':
      case 'okay':
        if (k === 'okay') {
          a.okay--
          cost = 0
        }
        a.shield++
        msg = 'Soundboard secured'
        break
      case 'plant':
        if (++a.level === 3) {
          a.sown = true
          a.track += 4
          a.level = 0
          a.seed--
        }
        msg = 'Blue corn · ' + a.track + ' acres'
        break
      case 'save':
        a.saved = true
        a.seed++
        a.cans += q.name === 'Mae' ? 2 : 1
        msg = 'Seed bank · ' + a.cans
        break
      default:
        a.job = k
        if (++a.level === 3) {
          a.track++
          a.job = ''
          a.level = 0
          a.steps.push(k)
          msg = k + ' finished'
        }
    }
  spend(msg, cost)
}
function packet() {
  dialog(
    'Seed packet · private to this browser',
    'Three lines',
    '<p>Write three lines to be kept under Sage’s passport until the ice storm.</p><textarea rows=4 id=lines maxlength=340>' +
      esc(state.packet) +
      '</textarea>' +
      go('Seal packet', 'sealPacket()'),
  )
}
function sealPacket() {
  let v = $('lines')
    .value.trim()
    .split('\n')
    .filter((x) => x.trim())
  if (v.length !== 3) {
    $('lines').placeholder = 'Write exactly three lines'
    $('lines').style.borderColor = 'orange'
    return
  }
  state.packet = v.join('\n')
  spend('Seed packet sealed', 0)
}
function section14() {
  dialog(
    'Envelope 10',
    'Settlement',
    '<div class=paper><s>Section fourteen</s></div><input id=init maxlength=5 placeholder="Your initials">' +
      go('Strike and initial', 'initialClause()'),
  )
}
function initialClause() {
  let v = $('init').value.trim()
  if (!v) return
  state.initials = v
  A().struck = true
  add(state.env, 10)
  A().expo = max(0, A().expo - 1)
  spend('Section fourteen struck', 0)
}
function gate() {
  let a = A(),
    n = C(),
    m = a.modal
  if (m === 'intro')
    return dialog(
      unlock[state.ch] || 'Story deck · Prologue',
      B()[0],
      '<div class=paper>' +
        B()[8]
          .split('|')
          .slice(0, n === 4 ? 3 : 1)
          .join(' ') +
        '</div><p>' +
        rules[state.ch] +
        '</p>' +
        note(B()[6]) +
        go('Take the first turn', 'ungate()'),
      true,
    )
  if (m === 'stop')
    return dialog(
      'STOP · Box 6',
      'Bridge of boats',
      '<div class=paper>Hank has reached Billie’s light. Vernon Sixkiller brings three hard drives. The files reach forty journalists.</div><p>This is a saved session break. When ready, pass the radio to Nola’s fleet.</p>' +
        go('Open Vernon’s dossier', 'vernon()'),
      true,
    )
  if (m === 'vernon')
    return dialog(
      'Rule card · Ruth Whitebird',
      'Handheld chain',
      note('Three drives recovered · Diesel +5 · Relief ready') +
        '<p>Say who you’re calling, then your own name. Jett can interrupt the channel. Use a handheld chain to reconnect the boats.</p>' +
        go('Launch the fleet', 'ungate()'),
      true,
    )
  if (m === 'wall')
    return dialog(
      'The seawall · Calvin Sixkiller',
      'Names on the wall',
      '<p>Calvin recognizes the men he hired. Say a name and one detail you remember about that person. The men stand down. Vernon’s call reaches the house.</p><div class=paper>“Will you stay with me?”<br><br>“No.”</div><p>Read their names aloud. Darnell Osceola. Ruth Whitebird.</p>' +
        go('Place both in Remembered', 'wallDone()'),
      true,
    )
  if (m === 'glass') glass()
}
function vernon() {
  let a = A()
  a.modal = 'vernon'
  add(a.flags, 'drives')
  animate('Three drives')
  log('Vernon · three drives')
  render()
}
function ungate() {
  let a = A()
  if (a.modal === 'vernon') {
    a.drop = performance.now()
    focusArea(1335, 838, 2.35)
  } else if (C() === 4) focusArea(285, 195, 1.85)
  else if (C() === 6) focusArea(1300, 830, 1.85)
  a.modal = ''
  closeBox()
  if (!a.ap) endTurn()
  else render()
}
function glass() {
  let a = A(),
    n = C(),
    days = interval(),
    list = ['Water', 'Weed', 'Forty laps', 'Recite', 'Margins']
  dialog(
    'Sage’s board · ' + month(),
    'The glass house',
    note(
      'Self ' +
        a.self +
        ' / 9 · ' +
        (state.days + days) +
        ' nights · ' +
        a.routine.length +
        '/5 routines',
    ) +
      trackTiles(a.cabin || 0, 9, 'cabin') +
      '<p>Keep the routine to rebuild a piece of the cabin. Skip it and a tile blurs. This interval covers ' +
      days +
      ' nights.</p>' +
      grid(
        list
          .map((k, j) =>
            btn(
              (a.routine.includes(j) ? '✓ ' : '') + k,
              'routine(' + j + ')',
              a.routine.includes(j) ? 'on' : '',
            ),
          )
          .join(''),
      ) +
      (state.days + days >= 178
        ? '<input id=margin maxlength=130 placeholder="A pencil note for the field guide">'
        : '') +
      '<div class=paper>' +
      tag('7:00 PM') +
      '<br>“Will you stay with me?” &nbsp; <b>No.</b></div>' +
      go(a.routine.length === 5 ? 'Rebuild cabin · close day' : 'Close day · lose one Self', 'night()'),
    true,
  )
}
function routine(j) {
  let a = A(),
    v = $('margin')?.value
  add(a.routine, j)
  glass()
  if ($('margin')) $('margin').value = v || ''
  save()
}
function interval() {
  let a = A(),
    cap = C() === 5 ? 325 : 402
  return max(0, min(cap - state.days, Math.ceil((cap - (C() === 5 ? 0 : 325)) / (C() === 5 ? 11 : 6))))
}
function night() {
  let a = A(),
    v = $('margin')?.value?.trim(),
    d = interval()
  if (v && a.routine.includes(4)) state.margins.push(v)
  a.self = clamp(a.self + (a.routine.length === 5 ? 1 : -1), 0, 9)
  state.self = a.self
  state.days += d
  if (a.marked) state.tally += d
  a.cabin = clamp((a.cabin || 0) + (a.routine.length === 5 ? 1 : -1), 0, 9)
  let i = nextRisk()
  if (a.draw.length > 1) a.used.unshift(a.draw.pop())
  log('No · ' + hubs[i][0] + ' set aside. Cabin tiles ' + a.cabin)
  a.modal = ''
  closeBox()
  nextTurn()
}
function month() {
  let v = state.days
  if (C() === 6) v = max(325, v)
  return new Date(Date.UTC(2025, 7, 7 + v)).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
function schedule() {
  clearTimeout(autoTimer)
  if (state.phase === 'play' && !A().modal && $('shade').hidden && !isHuman())
    autoTimer = setTimeout(bot, 680)
}
function bot() {
  clearTimeout(autoTimer)
  if (state.phase !== 'play' || A().modal || isHuman() || !$('shade').hidden) return
  let a = A(),
    q = p(),
    i = q.pos,
    n = C(),
    high = sites().find((j) => a.risk[j] >= 3 && !a.holds.includes(j)),
    h = q.hand.findIndex((k) => k[0] === '+')
  if (high != null && h >= 0) return useHelp(h, high)
  if (((n === 5 && state.days < 325) || (n === 6 && state.days < 402)) && !a.marked) return countDay()
  if (n === 3 && !a.checks.includes(q.name)) return task('sign')
  if (n === 4 && a.track < 6) return task('flight')
  if (n === 6) {
    if (a.swim < 8) return task('swim')
    if (a.jam) return task('relay')
    if (a.rest <= 1) return task('rest')
    if (a.boats < 40) return task(a.diesel ? 'boats' : 'fuel')
  }
  if (n === 7 && !a.protected && q.name === 'Renée') return powerUse()
  if (n === 8 && a.checks.length < 3) return task('form')
  if (n === 9) {
    if (!a.clocks || (a.risk[6] > 1 && a.clocks < 2)) return task('keeper')
    if (a.track < 4) return task('plot')
  }
  if (n === 10 && a.track < 4)
    return task(
      a.job || ['Cake', 'Good shirts', 'Fire pit', 'Drawing'].find((k) => !a.steps.includes(k)),
    )
  if (n === 11 && a.track < 12) return task([4, 8].includes(a.track) && !a.shield ? 'mic' : 'read')
  if (n === 12 && a.turn < 10) {
    if (!a.sown && a.seed) return task('plant')
    if (a.sown && !a.saved) return task('save')
  }
  if (a.risk[i] >= 2 && !a.holds.includes(i)) return hold()
  if (n === 2 && a.track < 4 && [0, 2, 3, 17].includes(i)) return task('plot')
  let choices = [...B()[4]].filter((k) => !a.filed.includes(k)),
    cnt = (k) => q.hand.filter((v) => v === k).length
  if (choices.length) {
    let k = choices.sort((a, b) => cnt(b) - cnt(a))[0]
    if (cnt(k) >= need(k)) {
      if (desks.includes(i)) return fileLead(k)
      let next = routes(q).find((j) => desks.includes(j))
      if (next != null) return move(next)
    } else {
      let j = q.hand.indexOf('?' + k)
      if (j >= 0) return verify(j)
      return task(k)
    }
  }
  if (a.risk[i]) return clearRisk()
  if (!a.holds.includes(i)) return hold()
  let near = routes(q)
    .filter((j) => a.risk[j] && !a.holds.includes(j))
    .sort((u, v) => a.risk[v] - a.risk[u])
  if (near.length) return move(near[0])
  endTurn()
}
function finishGame(win) {
  let a = A(),
    n = C(),
    last = win || state.attempt === 2
  if (n === 6 && last && !a.wall) {
    a.won = win
    a.modal = 'wall'
    render()
    return
  }
  closeBox()
  a.modal = ''
  a.won = win
  state.phase = 'report'
  state.help = clamp(state.help + (win ? -1 : 2), 0, 8)
  let result = win ? 'Complete' : last ? 'Carried forward' : 'Retry'
  state.record.push({ ch: n, try: state.attempt, result, breach: a.breach, help: state.help })
  log(result + ' · Help ' + state.help)
  if (last) {
    a.recorded = 9
    switch (n) {
      case 1:
        add(state.boxes, 1)
        sticker(4, win ? 'Canvas jacket' : 'Heirloom · canvas jacket')
        if (!win) state.marks[4] = 1
        animate('The Jacket')
        break
      case 2:
        state.post = pc.slice(0, 12)
        state.esther = win
        state.cards.Ray = 'Wedding photo removed'
        sticker(0, 'Esther · co-author')
        break
      case 3:
        state.extra = !win
        sticker(3, 'Treaty injunction')
        break
      case 4:
        state.tape = 'N4471R'.slice(0, a.track)
        add(state.boxes, 4)
        remember('Walter Jack')
        state.cards.Ray = 'Walter’s jacket'
        state.cards.Sage = 'Taken'
        animate('The Glass House')
        break
      case 5:
        state.searchSelf = a.self
        state.baseTally = state.tally
        state.days = 325
        state.fear = a.fear
        state.lostDays = win ? 0 : clamp(1 + 3 - a.filed.length + floor(a.breach / 3), 1, 5)
        state.baseMargins = state.margins.length
        state.post = pc.slice()
        sticker(1, 'Looking for Sage')
        add(state.env, 3)
        break
      case 6:
        state.boats = a.boats
        state.days = 402
        state.match = state.tally === 402
        remember('Darnell Osceola', 'Ruth Whitebird')
        add(state.env, 4)
        state.decagon = 'Honor. Family. Justice.'
        state.cards.Luke = 'Walter’s flight jacket'
        state.cards.Sage = 'Home · Open door'
        state.cards.Hank = 'Shoulder scar'
        state.cards.Shane = state.match ? '402' : 'The empty pin'
        animate('402')
        break
      case 7:
        state.writes = a.write
        state.self = win ? a.self : min(2, a.self)
        add(state.env, 7)
        if (!state.torn.includes('Campaign statement')) tear('Campaign statement')
        break
      case 8:
        state.cards.Ray = 'Candidate · The Report'
        state.pending = 3 - a.checks.length
        for (let j of [5, 8, 9]) add(state.env, j)
        tear('Brother sticker')
        break
      case 9:
        state.photos = a.expo + (win ? 0 : 2)
        remember('Esther Shakes', 'Jim Harjo', 'Kathleen Yazzie')
        break
      case 10:
        state.okay = a.track
        add(state.env, 13)
        animate('The Kites')
        break
      case 11:
        state.minutes = a.track
        state.leftOkay = win ? a.okay : 0
        add(state.env, 15)
        state.cards.Sage = 'Luke’s truck'
        animate('Tank’s Full')
        break
      case 12:
        state.cans = a.cans
        state.students = max(1, min(24, 2 * a.cans + (win ? 4 : 0)))
        remember('Vincent Attla', 'Sage Harjo')
        tear('Envelope 16 · unopened')
        break
    }
  }
  render()
  $('rail').scrollTop = 0
  tone(win ? 350 : 180, win ? 700 : 90, 1)
}
function wallDone() {
  A().wall = true
  finishGame(A().won)
}
function report() {
  let a = A(),
    retry = !a.won && state.attempt === 1
  return (
    '<h2>' +
    (a.won ? 'Chapter complete' : retry ? 'Regroup' : 'The cost') +
    '</h2>' +
    (!a.won
      ? note(
          (a.breach >= 8 ? 'Eight breaches. ' : a.empty ? 'Out of tokens. ' : 'Time ran out. ') +
            (retry ? 'Help rises for one more attempt. The board keeps its marks.' : B()[7]),
        )
      : '') +
    (!retry ? '<div class=paper>' + B()[8].split('|').at(-1) + '</div>' : '') +
    (C() === 6 && !retry
      ? note(
          state.boats +
            ' stations · ' +
            state.tally +
            ' / 402 · ' +
            (state.match ? 'Counts matched' : 'A gap on the board'),
        )
      : '') +
    row(tag('Help ' + state.help), tag(a.breach + ' breaches')) +
    go(
      retry ? 'Set up retry' : C() === 12 ? 'Open the Drawer' : 'Next chapter',
      retry ? 'advanceChapter()' : 'closingCards()',
    ) +
    row(btn('Read story', 'deckView()'), btn('Record', 'recordView()'))
  )
}
function closingCards() {
  dialog(
    'Read aloud · ' + B()[1],
    B()[0],
    B()[8]
      .split('|')
      .map((v, i) => '<div class=paper>' + tag(pad(i + 1)) + ' ' + v + '</div>')
      .join('') +
      go(C() === 12 ? 'Open the Drawer' : 'Set up ' + chapters[C()][0], 'closeBox();advanceChapter()'),
  )
}
function advanceChapter() {
  let retry = !A().won && state.attempt === 1
  state.attempt = retry ? 2 : 1
  state.game = null
  if (C() === 12 && !retry) {
    state.phase = 'end'
    for (let j of [1, 12, 14]) add(state.env, j)
    state.cards.Levi = 'Walter’s flight jacket'
    state.cards.Luke = 'Jacket passed to Levi'
    animate('The Drawer')
  } else {
    if (!retry) state.ch++
    state.phase = 'setup'
    newRole()
    selected = B()[3]
  }
  zoomBy(0)
  render()
  $('rail').scrollTop = 0
}
function epilogue() {
  return (
    tag('Succession · 2058') +
    '<h2>The Drawer</h2><p>At Ray’s funeral the canvas jacket goes with him. Luke passes Walter’s flight jacket to Levi.</p><div class=paper>Page 38. Eleven crossed-out starts to a letter.<br><br>The room was paid for until six. He ordered nothing.<br><br>In 2021 he turned down the Washington job for her.<br><br>' +
    esc(state.decagon) +
    '</div>' +
    (state.env.includes(11)
      ? note('Luke’s folder · photographs of the boys.')
      : btn(
          'Ray never opened this. You may.',
          'add(state.env,11);animate(envelopes[11]);render()',
          'wide',
        )) +
    (state.chose
      ? '<div class=paper>Whitehorse · The Polaroid<br><br>Looking for Sage.<br><b>Found her. He didn’t.</b></div>' +
        go('Your campaign record', 'recordView()')
      : '<p>Does Ray join Remembered?</p>' +
        row(
          btn('Yes', 'remember(full.Ray);state.chose=true;render()'),
          btn('No', 'state.chose=true;render()'),
        ))
  )
}
function ability() {
  let a = A(),
    q = p(),
    k = q.name,
    b = '',
    once = btn(
      'Use ability',
      'powerUse()',
      'wide',
      a.free ||
        (k === 'Kathleen' && q.used) ||
        (k === 'Nola' && (!a.boats || a.boats === 40)) ||
        (k === 'Thomas' && q.used),
    )
  if (k === 'Kaya' || k === 'Hank')
    b = a.team
      .map((u, i) =>
        u === q ? '' : btn(u.name, k === 'Kaya' ? 'travel(' + i + ')' : 'move(' + q.pos + ',' + i + ')'),
      )
      .join(' ')
  if (['Nola', 'Renée', 'Kathleen', 'Thomas'].includes(k)) b = once
  if (k === 'Levi')
    b = note(
      'Next council · ' +
        ['Seminole letter', 'Village vote', 'Tesuque rally'][min(2, floor(a.turn / 2))],
    )
  if (k === 'Cody') b = note('Next can · ' + (a.seed ? 'Viable' : 'Empty') + ' · ' + a.cans + ' saved')
  dialog(
    'Character ability',
    full[k] || k,
    '<p>' +
      powers[k] +
      '</p>' +
      (b || note('Applies automatically.')) +
      rule +
      btn('Team', 'teamView()'),
  )
}
function powerUse() {
  let a = A(),
    k = p().name
  a.free = true
  if (k === 'Renée') a.protected = true
  if (k === 'Kathleen') {
    p().used = true
    a.ida = true
  }
  if (k === 'Nola') {
    a.boats++
    if (a.boats === 40) sticker(11, 'Forty-mile corridor')
  }
  if (k === 'Thomas') {
    p().used = true
    a.seed += 1
  }
  spend(k + ' · ' + powers[k], 0)
}
function teamView() {
  dialog(
    'Table · ' + state.humans + ' playing locally',
    'Character cards',
    A()
      .team.map(
        (q, j) =>
          '<div class=line><span class=circle style="background:' +
          colors[j] +
          '">' +
          q.name[0] +
          '</span><h3>' +
          (full[q.name] || q.name) +
          '</h3></div><p>' +
          powers[q.name] +
          '</p>' +
          tag(hubs[q.pos][0] + ' · Count ' + q.count) +
          '<p>' +
          q.hand.map(cardName).join(' · ') +
          '</p>' +
          (state.cards[q.name] ? note(state.cards[q.name]) : '') +
          rule,
      )
      .join('') + (isHuman() ? go('Active ability', 'ability()') : ''),
  )
}
function guide() {
  dialog(
    'Chapter ' + pad(C()) + ' · ' + B()[1],
    B()[0],
    '<div class=paper>' +
      B()[6] +
      '</div><p>' +
      rules[state.ch] +
      '</p>' +
      note(
        [
          'Open Election, find matching Leads, then file at Phoenix. Share to bring sets together.',
          'Survey four times in Alaska. Research Paper and file in Juneau.',
          'Sign with two characters. Travel to Juneau for filing.',
          'Each pass records one tile in four actions. Finish six passes.',
          'Use Search to investigate, then Hand to verify. Keep count each turn through night 325.',
          'Keep count through 402, then maintain forty boats and eight Noise. Rotate relief before ending on one Sleep.',
          'Protect Self with No or restore a sentence. Spend spare actions on write-ins.',
          'Complete the three forms, log a plant, type a page and write three lines.',
          'Invite keepers each turn. The struck clause reduces Exposure once.',
          'Return to the same job until all three steps are done.',
          'Store two protections before the cutoffs.',
          'Plant three times each season and save the harvest. End the eleventh turn for the students.',
        ][state.ch],
      ) +
      tag('If the second attempt fails') +
      '<p>' +
      B()[7] +
      '</p>' +
      go('Table rules', 'helpBook()'),
  )
}
function helpBook() {
  dialog(
    'The Long Way Home · Digital edition',
    'How to play',
    '<div class=paper>Keep the promise. Follow the search. Bring the story home.<br><br>The events are fixed. Your decisions change what they cost.</div>' +
      '<h3>Start here</h3><p>Choose one to four local players. Fill extra seats with the computer. Pass the device when the active name changes. Open the gold chapter task to work on your goal. Guide explains each chapter.</p>' +
      '<h3>Four actions</h3><p>Travel one route. Clear one cube. Hold a hub so no new cubes can land this chapter. Share a Lead with someone here. File five matching Leads at a teal Desk. Use Keep count before ending a search turn to tally the coming nights. In other acts it records a personal mark.</p>' +
      '<p>Hand shows your ability and cards. Help lets you jump or clear a whole hub for free. You can trade two Leads for Help. Four spent actions end your turn automatically.</p>' +
      '<h3>Two draws</h3><p>Draw two cards, then place threats. A Setback increases the rate, places three cubes at one hub and returns used threats to the top. A fourth cube causes a breach and spreads to neighbors. Every scar guarantees at least one starting cube in future chapters.</p>' +
      '<h3>What lasts</h3><p>Eight breaches, forty cubes in play or running out of draws costs an attempt. A win lowers Help by one. A loss adds two, up to eight. Retry once, then carry the cost into the next chapter. Story cards fill in the remaining scenes at chapter close.</p>' +
      '<h3>At the desk</h3><p>Drag to rotate and tilt. Zoom with the wheel or + and −, then drag to pan. Shift-drag to rotate while zoomed. Click a hub, a desk prop or the date to inspect it. The menu exports the local save.</p>' +
      go('Chapter guide', 'guide()'),
  )
}
function hub(i) {
  selected = i
  let a = A(),
    active = isHuman(),
    here = active && i === p().pos,
    people = a?.team.filter((q) => q.pos === i).map((q) => q.name) || []
  dialog(
    desks.includes(i) ? 'Federal Desk · Filing available' : 'Route hub',
    hubs[i][0],
    row(pill(threat() + ' ' + (a?.risk[i] || 0)), pill('Scars ' + (state.marks[i] || 0))) +
      (people.length ? note(people.join(' · ')) : '') +
      (state.stickers[i] ? '<div class=paper>' + state.stickers[i] + '</div>' : '') +
      (a?.holds.includes(i) ? note('Station · held') : '') +
      (here
        ? grid(
            btn('Clear', 'clearRisk()', '', !a.risk[i]) +
              btn('Hold', 'hold()', '', a.holds.includes(i)) +
              btn('File', 'filePanel()', '', !desks.includes(i)) +
              btn('Share', 'share()'),
          )
        : active
          ? btn('Travel here', 'move(' + i + ')', 'big', !routes(p()).includes(i))
          : '') +
      rule +
      tag('Connected places') +
      grid(links[i].map((j) => btn(hubs[j][0], 'hub(' + j + ')')).join('')),
  )
}
function risks() {
  dialog(
    'Black cubes · ' + (40 - sum(A()?.risk || [])) + ' in reserve',
    threat(),
    '<p>At three cubes the next arrival breaches. A red ring records a permanent scar. A turquoise pin holds a station.</p>' +
      grid(
        sites()
          .map((i) =>
            btn(
              hubs[i][0] + ' · ' + (A()?.risk[i] || 0) + (state.marks[i] ? ' ✦' : ''),
              'hub(' + i + ')',
              A()?.risk[i] === 3 ? 'warn' : '',
            ),
          )
          .join(''),
      ),
  )
}
function historyView() {
  dialog(
    'Most recent first',
    'Table journal',
    state.log.map((v) => '<p>' + esc(v) + '</p>').join('') || 'The first chapter awaits.',
  )
}
function archive() {
  dialog(
    'Corkboard · evidence',
    'Decagon',
    '<div class=paper>DECAGON<br><br>' +
      (state.decagon || 'Ten faces. One company.') +
      '<br>' +
      esc(state.inscription || '') +
      '</div>' +
      (C() >= 3
        ? '<input id=cardText maxlength=100 aria-label="Index card" placeholder="Write on the card" value="' +
          esc(state.inscription || '') +
          '">' +
          btn('Pin note', "state.inscription=$('cardText').value;save();archive()")
        : '') +
      rule +
      tag('Shane’s postcards') +
      '<p>' +
      (state.post.join(' · ') || 'Box 2 is sealed.') +
      '</p>' +
      tag('Seed packet · team tally') +
      note(
        state.days +
          ' nights · ' +
          state.tally +
          ' counted' +
          (state.match === undefined ? '' : state.match ? ' · Shane’s 402 pinned' : ' · Empty pin'),
      ) +
      (state.env.includes(5)
        ? state.margins.map((x) => '<div class=paper>' + esc(x) + '</div>').join('')
        : '') +
      Object.entries(state.cards)
        .map(([k, v]) => row(tag(k), v))
        .join('') +
      rule +
      btn('Board scars', 'risks()'),
  )
}
function memory() {
  dialog(
    'Cards kept intact',
    'Remembered',
    (state.rem.map((x) => '<div class=paper>✧ &nbsp; ' + x + '</div>').join('') ||
      '<p>The sleeve is empty.</p>') +
      rule +
      tag('Discard tray') +
      '<p>' +
      (state.torn.join(' · ') || 'Nothing retired yet.') +
      '</p>',
  )
}
function dossiers() {
  let list = (names, open, b) =>
    names
      .slice(1)
      .map((v, i) =>
        row(
          tag((b ? 'Box ' : 'Envelope ') + pad(i + 1)),
          open.includes(i + 1)
            ? btn(v, 'inspectCase(' + Number(b) + ',' + (i + 1) + ')')
            : pill(
                !b && i === 15 && state.torn.includes('Envelope 16 · unopened')
                  ? 'Destroyed'
                  : !b && i === 4 && C() >= 7
                    ? 'Evidence · sealed'
                    : 'Sealed',
              ),
        ),
      )
      .join('')
  dialog(
    'Unlocks through play',
    'Legacy dossiers',
    list(boxes, state.boxes, true) +
      rule +
      list(envelopes, state.env, false) +
      rule +
      tag('Discard tray') +
      '<p>' +
      state.torn.join(' · ') +
      '</p>',
  )
}
function inspectCase(b, i) {
  let label = (b ? boxes : envelopes)[i]
  animate(label)
  dialog(
    (b ? 'Box ' : 'Envelope ') + pad(i),
    label,
    '<div class=paper>' +
      (b
        ? rules[[0, 0, 1, 2, 4, 4, 5, 6, 7, 8, 10, 11][i]]
        : [
            '',
            'The Washington offer. In 2021 Ray declined it for Sage.',
            'Tower tape · ' + (state.tape || 'Recording'),
            'Luke saw the curtain. Ray kept the records.',
            state.match ? 'Both counts read 402.' : 'The pin stays empty.',
            state.margins.map(esc).join('<br>') || 'No margin notes.',
            'Ray steps off the lawn. His card leaves play.',
            'The statement goes into the lid.',
            '312 photographs. The margins come back.',
            'The road runs past Chama.',
            'Section fourteen · struck by ' + esc(state.initials),
            'Photographs of the boys.',
            'Eleven crossed-out beginnings.',
            'The whale clears the ridge. The hawk goes into WINTER.',
            'Room kept until six. No orders.',
            'Luke’s truck goes to Sage.',
          ][i]) +
      '</div>' +
      go('View dossiers', 'dossiers()'),
  )
}
function deckView(j = state.ch) {
  let count = j < state.ch || state.phase === 'end' ? 9 : A() ? max(j === 3 ? 3 : 1, A().recorded) : 0
  dialog(
    'Story deck · ' + count + ' / 9',
    chapters[j][0],
    row(
      btn('Previous', 'deckView(' + (j - 1) + ')', '', !j),
      btn('Next', 'deckView(' + (j + 1) + ')', '', j >= state.ch),
    ) +
      chapters[j][8]
        .split('|')
        .slice(0, count)
        .map((v, i) => '<div class=paper>' + pad(i + 1) + ' &nbsp; ' + v + '</div>')
        .join('') +
      (count < 9 ? note('The remaining scenes are sealed.') : ''),
  )
}
function calendar() {
  dialog(
    'Campaign calendar',
    'Fifty years',
    note('August 2025 — September 2026 · ' + state.days + ' / 402 nights') +
      pgr(state.days, 402) +
      chapters
        .map((v, i) =>
          row(
            tag(pad(i + 1) + ' · ' + v[1]),
            btn(v[0], 'deckView(' + i + ')', i === state.ch ? 'on' : '', i > state.ch),
          ),
        )
        .join(''),
  )
}
function recordView() {
  let fields = [
    ['Tower tape', state.tape],
    ['Search days lost', state.lostDays],
    ['Stations', state.match === undefined ? undefined : state.boats],
    ['Count', state.tally + ' / ' + state.days],
    ['Write-ins', state.writes],
    ['Saturdays', state.pending == null ? undefined : 3 - state.pending],
    ['Photographers', state.pending == null ? undefined : state.photos],
    ['Okay tokens', state.record.some((o) => o.ch === 10) ? state.okay : undefined],
    ['Poem minutes', state.minutes],
    ['Seed cans', state.students && state.cans],
    ['Students', state.students],
    ['Help', state.help],
  ]
  dialog(
    'The cost of the promise',
    'Campaign record',
    grid(
      btn('Corkboard', 'archive()') +
        btn('Remembered', 'memory()') +
        btn('Journal', 'historyView()') +
        btn('Export save', 'exportGame()'),
    ) +
      fields.map(([k, v]) => row(tag(k), pill(v ?? '—'))).join('') +
      rule +
      state.record
        .map((o) =>
          row(
            pad(o.ch) + ' · ' + chapters[o.ch - 1][0],
            pill(o.result + ' · ' + o.breach + ' breaches'),
          ),
        )
        .join(''),
  )
}
function settings() {
  dialog(
    'Campaign · local save',
    'Table menu',
    '<p>Your campaign saves in this browser after each action. Keep an exported copy before clearing browser data. Handwritten notes are included.</p>' +
      go('Export campaign', 'exportGame()') +
      rule +
      tag('Restore a previous save') +
      '<input type=file accept=".json" onchange="loadSave(this.files[0])">' +
      grid(
        btn('Rules', 'helpBook()') +
          btn('Remembered', 'memory()') +
          btn('Reset view', 'zoomBy(0);closeBox()') +
          btn('New campaign', 'resetAsk()'),
      ) +
      rule +
      tag('The Long Way Home · Roscoe Sincero') +
      '<p>Condensed digital adaptation of the twelve-chapter campaign. Original illustrated board and scene art created with AI. Geography and distances are illustrative.</p>',
  )
}
function exportGame() {
  let el = document.createElement('a')
  el.href = URL.createObjectURL(
    new Blob([JSON.stringify({ edition: 1, state }, null, 2)], { type: 'application/json' }),
  )
  el.download = 'Long-Way-Home-Ch' + pad(C()) + '.json'
  el.click()
  setTimeout(() => URL.revokeObjectURL(el.href), 10000)
}
let pending
async function loadSave(file) {
  if (!file) return
  try {
    if (file.size > 1500000) throw 1
    let d = JSON.parse(await file.text()),
      v = d.state
    if (
      d.edition !== 1 ||
      !Number.isInteger(v.ch) ||
      !chapters[v.ch] ||
      !['setup', 'play', 'report', 'end'].includes(v.phase) ||
      !!v.game !== ['play', 'report'].includes(v.phase)
    )
      throw 1
    function check(o) {
      if (typeof o === 'string' && /[<>]/.test(o)) throw 1
      if (o && typeof o === 'object')
        for (let k of Object.keys(o)) {
          if (/[<>]|__proto__|constructor/.test(k)) throw 1
          check(o[k])
        }
    }
    let clean = structuredClone(v)
    for (let k of ['packet', 'log', 'inscription', 'initials', 'margins']) delete clean[k]
    check(clean)
    if (
      !Array.isArray(v.log) ||
      !Array.isArray(v.record) ||
      !Array.isArray(v.rem) ||
      !Array.isArray(v.margins) ||
      !Number.isInteger(v.seats) ||
      v.seats < 2 ||
      v.seats > 4 ||
      !Number.isInteger(v.humans) ||
      v.humans < 1 ||
      v.humans > v.seats
    )
      throw 1
    if (
      v.game &&
      (!v.game.team[v.game.who] ||
        !v.game.team.every(
          (q) =>
            Number.isInteger(q.pos) &&
            hubs[q.pos] &&
            chapters[v.ch][2].split(' ').includes(q.name) &&
            q.hand.every((k) => typeof k === 'string' && /^([PAWG]|\?[PAWG]|\+\d+)$/.test(k)),
        ))
    )
      throw 1
    pending = v
    dialog(
      'Replace this campaign?',
      'Restore chapter ' + (v.ch + 1),
      '<p>This replaces your current board.</p>' + go('Restore campaign', 'restore()'),
    )
  } catch {
    dialog('Restore failed', 'Invalid save', '<p>Choose a campaign JSON exported from this game.</p>')
  }
}
function restore() {
  let old = state
  try {
    state = pending
    closeBox()
    newRole()
    selected = A() ? p().pos : B()[3]
    zoomBy(0)
    render()
  } catch {
    state = old
    newRole()
    render()
    notice('Could not load that campaign.')
  }
}
function resetAsk() {
  pending = initial()
  dialog(
    'Permanent action',
    'Clear the board?',
    '<p>All scars, annotations and chapter progress in this browser will be lost. Export a copy first if you want to keep them.</p>' +
      row(btn('Export save', 'exportGame()'), btn('Start over', 'restore()', 'warn')),
  )
}
let solo
function soloAsk() {
  solo = { day: 0, self: 6, done: [], tiles: 0, notes: [] }
  soloBoard()
}
function soloBoard() {
  let v = solo
  dialog(
    'Standalone · leaves your campaign untouched',
    'The Glass House',
    v.day === 13
      ? '<div class=paper>402 nights. The door is open.<br>' +
          v.tiles +
          ' cabin tiles · Self ' +
          v.self +
          '<br>' +
          v.notes.map(esc).join('<br>') +
          '</div>' +
          go('Return to the table', 'closeBox()')
      : note('Month ' + (v.day + 1) + ' / 13 · Self ' + v.self + ' · Cabin ' + v.tiles + '/9') +
          '<p>Keep four routines each month. Every third month, choose between the cabin and the field guide. Skipping the laps costs Self. Skipping the margins leaves a blank page.</p>' +
          grid(
            ['Water', 'Weed', 'Forty laps', 'Recite', 'Margins']
              .map((k, i) =>
                btn(
                  k,
                  'soloDo(' + i + ')',
                  v.done.includes(i) ? 'on' : '',
                  v.done.length >= (v.day % 3 === 2 ? 3 : 4) && !v.done.includes(i),
                ),
              )
              .join(''),
          ) +
          (v.done.includes(4) ? '<input id=margin maxlength=130 placeholder="Your field note">' : '') +
          '<div class=paper>“Will you stay with me?”<br>No.</div>' +
          go('Mark night ' + Math.round(((v.day + 1) * 402) / 13), 'soloNight()'),
  )
}
function soloDo(i) {
  let v = solo.done,
    u = $('margin')?.value
  if (v.includes(i)) v.splice(v.indexOf(i), 1)
  else v.push(i)
  soloBoard()
  if ($('margin')) $('margin').value = u || ''
}
function soloNight() {
  let v = solo
  v.tiles = clamp(v.tiles + ([0, 1, 3].every((k) => v.done.includes(k)) ? 1 : -1), 0, 9)
  v.self = clamp(v.self + (v.done.includes(2) ? 1 : -1), 0, 9)
  if ($('margin')?.value) v.notes.push($('margin').value)
  v.day++
  v.done = []
  soloBoard()
}
newRole()
selected = A() ? p().pos : B()[3]
render()
resize()
let lastFrame = -100
function loop(ms) {
  if (ms - lastFrame >= 28) {
    renderMap(ms)
    lastFrame = ms
  }
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
function trackTiles(value, total, kind = '') {
  return (
    '<div class="tiles ' +
    kind +
    '" style="--n:' +
    min(total, 10) +
    '">' +
    range(total)
      .map((i) => '<i class="' + (i < value ? 'filled' : '') + '"></i>')
      .join('') +
    '</div>'
  )
}
function chapterTrack() {
  let a = A(),
    n = C()
  if (n === 5 || n === 6) {
    let cap = n === 5 ? 325 : 402
    return (
      (n === 6 && a.swim >= 8
        ? trackTiles(a.boats, 40, 'fleet') +
          btn('Focus on the fleet', 'focusArea(1335,838,2.35)', 'wide')
        : '') +
      (state.days < cap
        ? row(tag('Night ' + state.days + ' / ' + cap), pill(a.marked ? 'Recorded' : 'Keep count'))
        : note('Team tally · ' + state.tally + ' nights'))
    )
  }
  if (n === 12) return trackTiles(a.track / 4, 10, 'corn')
  if (n === 4) return trackTiles(a.track, 6)
  if (n === 11) return trackTiles(a.track, 12)
  if (n === 7) return trackTiles(a.self, 9)
  return ''
}
