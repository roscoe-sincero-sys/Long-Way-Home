(() => {
  "use strict";
  const BOOK = window.LWH_BOOK, GAMES = window.LWH_GAMES || [], PARTS = window.LWH_AUDIOBOOKS || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, html = "") => { const n = document.createElement(tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (html) n.innerHTML = html; return n; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (id, cls = "i") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const fmt = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
  const NUM = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

  // ---------- storage ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("lwh." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("lwh." + k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
  };

  const toastEl = $("#toast"); let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.remove("off"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.add("off"), 2200); }

  // ---------- nav ----------
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const navLinks = $$(".nav ul a");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("section.block").forEach(s => io.observe(s));

  // ---------- audiobook ----------
  const audio = $("#audio");
  const saved = store.get("audio", {});
  let part = PARTS.find(p => p.id === saved.part) || PARTS[0];
  let cueEls = [], curCue = -1, curChapter = -1, followPauseUntil = 0, sleepAt = null, sleepMode = 0, hits = [], hitIdx = -1;
  const SPEEDS = [0.8, 1, 1.15, 1.25, 1.5, 1.75, 2];
  const SLEEP = [null, 15, 30, 45, "chapter"];
  let sleepChapter = -1;

  const dur = () => (isFinite(audio.duration) && audio.duration) || (part && part.duration) || 0;

  function cueAt(t) {
    const c = part.cues; let lo = 0, hi = c.length - 1, ans = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (c[mid][0] <= t + 0.05) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
    return ans;
  }
  function chapterAt(t) { let i = -1; part.chapters.forEach((c, k) => { if (c.start <= t + 0.05) i = k; }); return i; }
  function chapterEnd(i) { return i + 1 < part.chapters.length ? part.chapters[i + 1].start : dur(); }

  function loadPart(p, t = 0) {
    part = p;
    $("#partLabel").textContent = "Part " + (NUM[p.number] || p.number);
    $("#partTitle").textContent = p.title;
    $("#heroListen").lastChild.textContent = "Listen to Part " + (NUM[p.number] || p.number);
    const dl = $("#dl");
    if (p.download) { dl.href = p.download; dl.hidden = false; } else dl.hidden = true;
    audio.src = p.src;
    audio.currentTime = 0;
    pendingSeek = t;
    renderTranscript(); renderChapters(); renderTicks(); renderPartPicker();
    curCue = curChapter = -1; sync(t);
  }
  let pendingSeek = 0;
  audio.addEventListener("loadedmetadata", () => { if (pendingSeek) { audio.currentTime = pendingSeek; pendingSeek = 0; } renderTicks(); sync(); });

  function renderPartPicker() {
    const box = $("#partPicker"); box.innerHTML = "";
    if (PARTS.length < 2) return;
    PARTS.forEach(p => {
      const b = el("button", { class: "chip" + (p === part ? " on" : "") }, "Part " + p.number);
      b.onclick = () => { if (p !== part) { audio.pause(); loadPart(p, (store.get("pos", {})[p.id]) || 0); } };
      box.append(b);
    });
  }

  function renderTranscript() {
    const box = $("#transcript"); box.innerHTML = ""; cueEls = [];
    const heads = new Map(part.chapters.map(c => [c.cue, c]));
    const frag = document.createDocumentFragment();
    let para = null;
    part.cues.forEach((c, i) => {
      if (heads.has(i)) {
        const ch = heads.get(i);
        const h = el("h4", { "data-i": i }, `${esc(ch.label)}<b>${esc(ch.title)}</b>`);
        h.style.cursor = "pointer"; frag.append(h); cueEls[i] = h; para = null; return;
      }
      if (!para) { para = el("p"); frag.append(para); }
      const s = el("span", { "data-i": i }); s.textContent = c[2] + " ";
      para.append(s); cueEls[i] = s;
    });
    box.append(frag);
  }
  $("#transcript").addEventListener("click", e => {
    const t = e.target.closest("[data-i]"); if (!t) return;
    seek(part.cues[+t.dataset.i][0]); followPauseUntil = 0;
    if (audio.paused) play();
  });

  function renderChapters() {
    const ol = $("#chapters"); ol.innerHTML = "";
    part.chapters.forEach((c, i) => {
      const li = el("li");
      const bc = BOOK.chapters.find(b => b[1].toLowerCase() === c.title.toLowerCase() && (c.label === "Prologue") === (b[0] === "Prologue"));
      const num = c.label === "Prologue" ? "P" : c.label === "Epilogue" ? "E" : bc ? bc[0] : i + 1;
      li.innerHTML = `<button><span class="n">${num}</span><span class="t"><small>${esc(c.label)}</small>${esc(c.title)}</span><span class="d">${fmt(chapterEnd(i) - c.start)}</span><span></span><span class="bar"><i></i></span></button>`;
      li.firstChild.onclick = () => { seek(c.start); play(); };
      ol.append(li);
    });
  }
  function renderTicks() {
    const d = dur(); if (!d) return;
    $("#ticks").innerHTML = part.chapters.slice(1).map(c => `<span class="tick" style="left:${(c.start / d) * 100}%"></span>`).join("");
  }

  function sync(tOverride) {
    const t = tOverride ?? audio.currentTime, d = dur(), pct = d ? (t / d) * 100 : 0;
    $("#fill").style.width = pct + "%"; $("#knob").style.left = pct + "%";
    $("#miniProg").style.width = pct + "%";
    $("#tCur").textContent = fmt(t); $("#tDur").textContent = fmt(d);
    $("#timeline").setAttribute("aria-valuenow", Math.round(pct));
    $("#timeline").setAttribute("aria-valuetext", `${fmt(t)} of ${fmt(d)}`);
    if (audio.buffered.length) $("#buf").style.width = (audio.buffered.end(audio.buffered.length - 1) / d) * 100 + "%";

    const ci = chapterAt(t);
    if (ci !== curChapter) {
      curChapter = ci;
      const c = part.chapters[ci];
      const name = c ? (c.label === "Prologue" ? "Prologue: " : c.label.replace("Chapter ", "Ch. ") + ": ") + c.title : "Opening";
      $("#nowChapter").textContent = name;
      $("#miniTitle").textContent = name;
      $$("#chapters li").forEach((li, k) => li.classList.toggle("on", k === ci));
      if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: c ? c.title : part.title, artist: BOOK.author, album: `${BOOK.title}, Part ${part.number}: ${part.title}` });
    }
    if (ci >= 0) {
      const s = part.chapters[ci].start, e = chapterEnd(ci);
      $("#chapterLeft").textContent = fmt(e - t) + " left in chapter";
      $$("#chapters .bar i").forEach((b, k) => b.style.width = (k < ci ? 100 : k === ci ? ((t - s) / (e - s)) * 100 : 0) + "%");
    } else $("#chapterLeft").textContent = "";
    $("#miniTime").textContent = `${fmt(t)} / ${fmt(d)}`;

    const i = cueAt(t);
    if (i !== curCue) {
      if (curCue >= 0 && cueEls[curCue]) cueEls[curCue].classList.remove("cur");
      // mark everything before i as past, cheaply: toggle only the range that changed
      const from = Math.min(curCue, i), to = Math.max(curCue, i);
      for (let k = Math.max(0, from); k <= to; k++) cueEls[k] && cueEls[k].classList.toggle("past", k < i);
      if (curCue < 0) for (let k = 0; k < i; k++) cueEls[k] && cueEls[k].classList.add("past");
      curCue = i;
      if (i >= 0 && cueEls[i]) { cueEls[i].classList.add("cur"); followCue(); }
    }
  }

  function followCue(force) {
    if (!$("#follow").checked || curCue < 0 || $("#paneText").hidden) return;
    if (!force && Date.now() < followPauseUntil) return;
    scrollPaneTo(cueEls[curCue], force ? "auto" : "smooth");
  }
  function scrollPaneTo(node, behavior) {
    const pane = $("#textPane");
    const top = pane.scrollTop + node.getBoundingClientRect().top - pane.getBoundingClientRect().top - pane.clientHeight * 0.35;
    pane.scrollTo({ top, behavior });
  }
  ["wheel", "touchmove", "keydown"].forEach(ev => $("#textPane").addEventListener(ev, () => { followPauseUntil = Date.now() + 6000; }, { passive: true }));
  $("#follow").onchange = () => followCue(true);

  let raf = 0;
  function loop() { sync(); checkSleep(); raf = audio.paused ? 0 : requestAnimationFrame(loop); }
  let lastSave = 0;
  audio.addEventListener("timeupdate", () => {
    if (!raf) sync();
    if (Date.now() - lastSave > 3000) save();
  });
  audio.addEventListener("play", () => { setPlayIcons(true); if (!raf) raf = requestAnimationFrame(loop); showMini(); });
  audio.addEventListener("pause", () => { setPlayIcons(false); save(); });
  audio.addEventListener("ended", () => {
    const next = PARTS[PARTS.indexOf(part) + 1];
    if (next) { loadPart(next, 0); play(); toast(`Starting Part ${next.number}`); } else toast("End of the available audiobook");
  });
  audio.addEventListener("error", () => toast("The audio file couldn't be loaded"));

  function save() {
    lastSave = Date.now();
    const t = audio.currentTime || 0;
    const pos = store.get("pos", {}); pos[part.id] = t; store.set("pos", pos);
    store.set("audio", { part: part.id, t, rate: audio.playbackRate, vol: audio.volume, muted: audio.muted });
  }
  addEventListener("pagehide", save);

  function setPlayIcons(on) {
    ["#play", "#miniPlay"].forEach(s => { const b = $(s); b.querySelector("use").setAttribute("href", on ? "#i-pause" : "#i-play"); b.setAttribute("aria-label", on ? "Pause" : "Play"); });
  }
  function play() { const p = audio.play(); if (p) p.catch(() => toast("Press play to start the audio")); }
  function toggle() { audio.paused ? play() : audio.pause(); }
  function seek(t) { audio.currentTime = Math.max(0, Math.min(dur() - 0.1, t)); sync(audio.currentTime); followCue(true); }
  const skip = d => seek(audio.currentTime + d);

  $("#play").onclick = toggle; $("#miniPlay").onclick = toggle;
  $("#back").onclick = () => skip(-15); $("#miniBack").onclick = () => skip(-15);
  $("#fwd").onclick = () => skip(30); $("#miniFwd").onclick = () => skip(30);
  $("#prevCh").onclick = () => {
    const i = chapterAt(audio.currentTime);
    const c = part.chapters[i];
    seek(c && audio.currentTime - c.start > 3 ? c.start : (part.chapters[i - 1] || { start: 0 }).start);
  };
  $("#nextCh").onclick = () => { const c = part.chapters[chapterAt(audio.currentTime) + 1]; if (c) seek(c.start); };

  // timeline drag
  const tl = $("#timeline");
  const tlSeek = e => { const r = tl.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * dur()); };
  tl.addEventListener("pointerdown", e => { tl.setPointerCapture(e.pointerId); tlSeek(e); tl.onpointermove = tlSeek; });
  ["pointerup", "pointercancel"].forEach(ev => tl.addEventListener(ev, () => { tl.onpointermove = null; }));
  tl.addEventListener("keydown", e => {
    const m = { ArrowLeft: -15, ArrowRight: 30, PageDown: -60, PageUp: 60 }[e.key];
    if (m) { e.preventDefault(); skip(m); } else if (e.key === "Home") seek(0); else if (e.key === "End") seek(dur());
  });

  // volume and speed
  const vol = $("#vol");
  function setVolIcon() { $("#muteBtn use").setAttribute("href", audio.muted || audio.volume === 0 ? "#i-mute" : "#i-vol"); $("#muteBtn").setAttribute("aria-label", audio.muted ? "Unmute" : "Mute"); }
  vol.oninput = () => { audio.volume = +vol.value; audio.muted = false; setVolIcon(); save(); };
  $("#muteBtn").onclick = () => { audio.muted = !audio.muted; setVolIcon(); save(); };
  function setRate(r) { audio.playbackRate = r; audio.defaultPlaybackRate = r; $("#speed").textContent = r + "×"; $("#speed").classList.toggle("on", r !== 1); }
  $("#speed").onclick = () => { const i = SPEEDS.indexOf(audio.playbackRate); setRate(SPEEDS[(i + 1) % SPEEDS.length]); save(); };

  // sleep timer
  function setSleep(mode) {
    sleepMode = mode; sleepChapter = -1; const v = SLEEP[mode];
    sleepAt = v === null ? null : v === "chapter" ? "chapter" : Date.now() + v * 60000;
    $("#sleep span").textContent = v === null ? "Sleep" : v === "chapter" ? "End of chapter" : v + " min";
    $("#sleep").classList.toggle("on", v !== null);
    if (v !== null) toast(v === "chapter" ? "Pausing at the end of this chapter" : `Pausing in ${v} minutes`);
  }
  $("#sleep").onclick = () => setSleep((sleepMode + 1) % SLEEP.length);
  function checkSleep() {
    if (sleepAt === null) return;
    if (sleepAt === "chapter") {
      const i = chapterAt(audio.currentTime);
      if (sleepChapter < 0) sleepChapter = i;
      if (i !== sleepChapter) { audio.pause(); seek(part.chapters[i].start); sleepChapter = -1; setSleep(0); toast("Sleep timer: paused at the chapter break"); }
    } else if (Date.now() >= sleepAt) { audio.pause(); setSleep(0); toast("Sleep timer: paused"); }
  }
  setInterval(() => { if (!audio.paused && raf === 0) checkSleep(); }, 1000);

  // tabs
  $$(".tabs [role=tab]").forEach(tab => tab.onclick = () => {
    $$(".tabs [role=tab]").forEach(t => { const on = t === tab; t.setAttribute("aria-selected", on); $("#" + t.getAttribute("aria-controls")).hidden = !on; });
    if (tab.id === "tabText") followCue(true);
  });

  // transcript search
  const find = $("#find");
  find.addEventListener("input", () => {
    hits.forEach(i => cueEls[i] && cueEls[i].classList.remove("hit")); hits = []; hitIdx = -1;
    const q = find.value.trim().toLowerCase();
    if (q.length > 1) part.cues.forEach((c, i) => { if (c[2].toLowerCase().includes(q)) { hits.push(i); cueEls[i].classList.add("hit"); } });
    $("#findCount").textContent = q.length > 1 ? `${hits.length} found` : "";
    if (hits.length) jumpHit(0);
  });
  find.addEventListener("keydown", e => { if (e.key === "Enter" && hits.length) { e.preventDefault(); jumpHit((hitIdx + (e.shiftKey ? -1 : 1) + hits.length) % hits.length); } });
  function jumpHit(k) {
    hitIdx = k; followPauseUntil = Date.now() + 15000;
    scrollPaneTo(cueEls[hits[k]], "smooth");
    $("#findCount").textContent = `${k + 1} of ${hits.length}`;
  }

  // keyboard shortcuts
  addEventListener("keydown", e => {
    if (e.target.closest("input,textarea,select,[role=slider]") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Space" && !e.target.closest("button,a")) { e.preventDefault(); toggle(); }
    else if (e.key === "k") toggle();
    else if (e.key === "j") skip(-15);
    else if (e.key === "l") skip(30);
  });

  // media session
  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    ms.setActionHandler("play", play); ms.setActionHandler("pause", () => audio.pause());
    ms.setActionHandler("seekbackward", () => skip(-15)); ms.setActionHandler("seekforward", () => skip(30));
    ms.setActionHandler("previoustrack", () => $("#prevCh").click()); ms.setActionHandler("nexttrack", () => $("#nextCh").click());
    try { ms.setActionHandler("seekto", d => seek(d.seekTime)); } catch { /* unsupported */ }
  }

  // mini player
  const mini = $("#mini"); let listenVisible = true, started = false;
  const updateMini = () => mini.classList.toggle("off", listenVisible || !started);
  function showMini() { started = true; updateMini(); }
  new IntersectionObserver(([e]) => { listenVisible = e.isIntersecting; updateMini(); }, { threshold: 0.05 }).observe($(".player-grid"));

  // resume prompt in hero
  function renderResume() {
    const r = $("#resume");
    if (!saved.t || saved.t < 10 || !part) { r.hidden = true; return; }
    const ci = chapterAt(saved.t), c = part.chapters[ci];
    r.hidden = false;
    r.innerHTML = `You stopped at ${fmt(saved.t)}${c ? ` in “${esc(c.title)}”` : ""}. <button id="resumeBtn">Resume</button>`;
    $("#resumeBtn").onclick = () => { $("#listen").scrollIntoView(); play(); };
  }

  if (part) {
    loadPart(part, saved.part === part.id ? saved.t || 0 : 0);
    setRate(saved.rate || 1);
    audio.volume = saved.vol ?? 1; vol.value = audio.volume; audio.muted = !!saved.muted; setVolIcon();
    renderResume();
    requestAnimationFrame(() => followCue(true));
  } else {
    $("#listen .player-grid").innerHTML = `<div class="card" style="padding:30px">No audiobook parts found. Put an .mp3 and its .vtt in audioBooks/ and run <code>python tools/build_portal.py</code>.</div>`;
  }

  // ---------- games ----------
  const SWIMMER_ART = `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1633"/><stop offset=".55" stop-color="#14305a"/><stop offset=".56" stop-color="#06112a"/><stop offset="1" stop-color="#020815"/></linearGradient>
    <radialGradient id="sw-beam" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffe27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
    <rect width="320" height="180" fill="url(#sw-sky)"/>
    <g fill="#fff4ce">${Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 53) % 320}" y="${(i * 29) % 80}" width="${i % 5 ? 1 : 2}" height="${i % 5 ? 1 : 2}" opacity="${0.4 + (i % 3) * 0.2}"/>`).join("")}</g>
    <path d="M230 99h70v-6h-8v-10h-6v10h-20v-14h-6v14h-30z" fill="#041026"/><rect x="262" y="58" width="4" height="35" fill="#041026"/><rect x="259" y="54" width="10" height="6" fill="#ffd66b"/>
    <path d="M264 58L120 180H200z" fill="url(#sw-beam)" opacity=".7"/>
    <g fill="none" stroke="#2f6aa1" stroke-width="2" opacity=".7"><path d="M0 104h20M40 112h30M110 106h24M170 116h40M240 110h28M10 128h22M90 132h40M200 136h26"/></g>
    <g fill="#89c9d4" opacity=".75"><path d="M60 140a8 8 0 0 1 16 0z"/><path d="M62 140v8M66 140v11M70 140v7M74 140v10" stroke="#89c9d4" stroke-width="1.5"/></g>
    <g transform="translate(118 118)"><rect x="0" y="0" width="34" height="8" rx="4" fill="#0b0b0b"/><circle cx="38" cy="4" r="5" fill="#2a1d16"/><path d="M-12 2l12 2-12 4z" fill="#0b0b0b"/><path d="M14 0l10-8M20 8l10 6" stroke="#0b0b0b" stroke-width="3"/><circle cx="-24" cy="5" r="4" fill="#d8b15a"/><path d="M-20 5h8" stroke="#555" stroke-width="1"/></g>
    <g fill="#bfe8ff" opacity=".7"><circle cx="164" cy="112" r="1.5"/><circle cx="168" cy="104" r="2"/><circle cx="163" cy="96" r="1.2"/></g>
  </svg>`;

  const chapterName = n => { const c = BOOK.chapters.find(c => c[0] === String(n)); return c ? c[1] : ""; };
  let sortBy = "story";
  function renderGames() {
    const played = store.get("played", {});
    const order = (g, i) => (g.chapter ? +g.chapter : 99) * 100 + i;
    const list = GAMES.map((g, i) => ({ g, i })).sort((a, b) => sortBy === "recent" ? (played[b.g.id] || 0) - (played[a.g.id] || 0) || order(a.g, a.i) - order(b.g, b.i) : order(a.g, a.i) - order(b.g, b.i));
    const box = $("#games"); box.innerHTML = "";
    list.forEach(({ g }) => {
      const art = g.image ? `<img src="${esc(g.image)}" alt="" loading="lazy" decoding="async">` : SWIMMER_ART;
      const ch = g.chapter ? `Chapter ${g.chapter} · ${esc(chapterName(g.chapter))}` : "Across the novel";
      const when = played[g.id] ? `<span class="badge r played">Played</span>` : "";
      const card = el("article", { class: "card game", id: "game-" + g.id });
      card.innerHTML = `<div class="art"><span class="badge">${esc(g.genre)}</span>${when}${art}</div>
        <div class="body">
          <div class="ch">${ch}</div>
          <h3>${esc(g.title)}</h3>
          <p class="log">${esc(g.logline)}</p>
          <p>${esc(g.blurb)}</p>
          <div class="meta"><span>${icon("pin")}${esc(g.place)}</span><span>${icon("clock")}${esc(g.minutes)}</span></div>
          <div class="foot"><span class="keys">${esc(g.controls)}</span><a class="btn main sm" href="${esc(g.href)}" target="_blank" rel="noopener" data-game="${esc(g.id)}">Play ${icon("out")}</a></div>
        </div>`;
      box.append(card);
    });
  }
  $("#games").addEventListener("click", e => {
    const a = e.target.closest("[data-game]"); if (!a) return;
    if (!audio.paused) { audio.pause(); toast("Audiobook paused while you play"); }
    const played = store.get("played", {}); played[a.dataset.game] = Date.now(); store.set("played", played);
    setTimeout(renderGames, 400); renderMap();
  });
  $$("[data-sort]").forEach(b => b.onclick = () => { sortBy = b.dataset.sort; $$("[data-sort]").forEach(x => x.classList.toggle("on", x === b)); renderGames(); });

  // ---------- story map ----------
  function renderMap() {
    const box = $("#storyMap"); box.innerHTML = "";
    const pos = store.get("pos", {});
    BOOK.chapters.forEach(([n, title]) => {
      let audioHit = null;
      PARTS.forEach(p => p.chapters.forEach(c => { if (c.title.toLowerCase() === title.toLowerCase() && (n === "Prologue" ? c.label === "Prologue" : c.label !== "Prologue")) audioHit = { p, c }; }));
      const games = GAMES.filter(g => g.chapter === n);
      const label = /^\d+$/.test(n) ? "Chapter " + n : n;
      const isNow = audioHit && audioHit.p === part && part.chapters.indexOf(audioHit.c) === curChapter && (pos[part.id] || 0) > 0;
      const stop = el("div", { class: "stop" + (audioHit ? " audio" : "") + (games.length ? " game" : "") + (isNow ? " now" : "") });
      stop.innerHTML = `<div class="n">${esc(label)}${isNow ? " · You're here" : ""}</div><div class="t">${esc(title)}</div><div class="acts"></div>`;
      const acts = stop.querySelector(".acts");
      if (audioHit) {
        const b = el("button", { class: "chip" }, `${icon("head")}Listen · Part ${audioHit.p.number}`);
        b.onclick = () => { if (audioHit.p !== part) loadPart(audioHit.p, 0); seek(audioHit.c.start); $("#listen").scrollIntoView(); play(); };
        acts.append(b);
      }
      games.forEach(g => acts.append(el("a", { class: "chip", href: "#game-" + g.id }, `${icon("pad")}${esc(g.title)}`)));
      box.append(stop);
    });
    const extra = GAMES.filter(g => !g.chapter);
    if (extra.length) {
      const stop = el("div", { class: "stop game" });
      stop.innerHTML = `<div class="n">Across the novel</div><div class="t">Campaign games</div><div class="acts"></div>`;
      extra.forEach(g => stop.querySelector(".acts").append(el("a", { class: "chip", href: "#game-" + g.id }, `${icon("pad")}${esc(g.title)}`)));
      box.append(stop);
    }
  }

  // ---------- about ----------
  $("#premise").textContent = BOOK.premise;
  $("#gameCount").textContent = (NUM[GAMES.length] || GAMES.length);
  $("#pdf").href = BOOK.pdf;
  const totalAudio = PARTS.reduce((s, p) => s + p.duration, 0);
  $("#facts").innerHTML = [
    [BOOK.chapters.length - 2, "Chapters"],
    [GAMES.length, "Browser games"],
    [PARTS.length, PARTS.length === 1 ? "Audiobook part" : "Audiobook parts"],
    [Math.round(totalAudio / 60) + "m", "Narration so far"]
  ].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("");

  renderGames();
  renderMap();
})();
