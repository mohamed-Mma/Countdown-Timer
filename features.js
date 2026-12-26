(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const view = $('design-view');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };

  /* ---------- designs ---------- */
  const big = (cls) => () => { view.innerHTML = `<div class="${cls}"><b></b></div>`; return (t) => { view.querySelector('b').textContent = t.text; }; };
  const perChar = (make, set) => () => {
    let shape = '', cells = [];
    return (t) => {
      const mask = t.text.replace(/\d/g, '0');
      if (mask !== shape) {
        shape = mask;
        view.innerHTML = `<div class="row">${[...mask].map((c) => c === ':' ? '<i class="colon">:</i>' : make()).join('')}</div>`;
        cells = [...view.querySelectorAll('.cell')];
      }
      [...t.text.replace(/:/g, '')].forEach((d, i) => set(cells[i], d));
    };
  };
  const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcfgd'];

  const designs = {
    classic: ['Classic card'],
    radial: ['Radial progress', () => {
      view.innerHTML = '<div class="dial"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle class="arc" cx="50" cy="50" r="44" pathLength="100"/></svg><b></b></div>';
      return (t) => { view.querySelector('.arc').style.strokeDasharray = `${t.p * 100} 100`; view.querySelector('b').textContent = t.text; };
    }],
    segmented: ['Segmented ring', () => {
      view.innerHTML = `<div class="dial"><svg viewBox="0 0 100 100">${Array.from({ length: 60 }, (_, i) => `<line class="tick" x1="50" y1="3" x2="50" y2="11" transform="rotate(${i * 6} 50 50)"/>`).join('')}</svg><b></b></div>`;
      const ticks = view.querySelectorAll('.tick');
      return (t) => { const n = t.total % 60 || (t.total ? 60 : 0); ticks.forEach((el, i) => el.classList.toggle('on', i < n)); view.querySelector('b').textContent = t.text; };
    }],
    linear: ['Linear bar', () => {
      view.innerHTML = '<div class="linear"><b></b><div><span></span></div></div>';
      return (t) => { view.querySelector('b').textContent = t.text; view.querySelector('span').style.width = `${t.p * 100}%`; };
    }],
    liquid: ['Liquid fill', () => {
      view.innerHTML = '<div class="liquid"><span></span><b></b></div>';
      return (t) => { view.querySelector('span').style.top = `${(1 - t.p) * 100}%`; view.querySelector('b').textContent = t.text; };
    }],
    flip: ['Flip clock', perChar(() => '<span class="cell flip"><em></em></span>', (el, d) => {
      const em = el.firstChild, old = em.textContent;
      if (old === d) return;
      em.textContent = d;
      if (old) { const flap = document.createElement('i'); flap.textContent = old; flap.onanimationend = () => flap.remove(); el.append(flap); }
    })],
    led: ['7-segment LED', perChar(() => `<span class="cell seg">${[...'abcdefg'].map((s) => `<i class="${s}"></i>`).join('')}</span>`,
      (el, d) => [...el.children].forEach((s) => s.classList.toggle('on', SEG[d].includes(s.className[0]))))],
    slot: ['Rolling numbers', perChar(() => `<span class="cell slot"><span>${[...'0123456789'].map((n) => `<i>${n}</i>`).join('')}</span></span>`,
      (el, d) => { el.firstChild.style.transform = `translateY(-${d * 10}%)`; })],
    analog: ['Analog stopwatch', () => {
      view.innerHTML = `<div class="analog"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="6" x2="50" y2="12" transform="rotate(${i * 30} 50 50)"/>`).join('')}<line class="min" x1="50" y1="50" x2="50" y2="24"/><line class="sec" x1="50" y1="58" x2="50" y2="10"/></svg><b></b></div>`;
      return (t) => {
        view.querySelector('.sec').setAttribute('transform', `rotate(${(t.ms / 1000 % 60) * 6} 50 50)`);
        view.querySelector('.min').setAttribute('transform', `rotate(${(t.ms / 60000 % 60) * 6} 50 50)`);
        view.querySelector('b').textContent = t.text;
      };
    }],
    minimal: ['Minimal type', big('minimal')],
    glass: ['Glassmorphism', big('glass')],
    neu: ['Neumorphism', big('neu')],
    neon: ['Neon glow', big('neon')],
    pill: ['Floating pill', () => {
      view.innerHTML = '<p>Your timer is floating at the top of the screen.</p><div class="pill"><i></i><b></b></div>';
      return (t) => { view.querySelector('b').textContent = t.text; view.querySelector('i').style.setProperty('--p', `${t.p * 360}deg`); };
    }]
  };

  let update = null;
  let last = window.TickTick.snapshot();
  function draw(s = last) {
    last = s;
    if (!update) return;
    const total = Math.ceil(s.r / 1000);
    const two = (n) => String(n).padStart(2, '0');
    const h = Math.floor(total / 3600);
    const text = (h ? `${two(h)}:` : '') + `${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`;
    update({ text, total, ms: s.r, p: s.d ? s.r / s.d : 0 });
    view.classList.toggle('done', s.r <= 0);
  }
  function setDesign(key) {
    if (!designs[key]) key = 'classic';
    const build = designs[key][1];
    view.className = `d-${key}`;
    view.innerHTML = '';
    view.hidden = !build;
    $('timer-stage').classList.toggle('custom-design', !!build);
    update = build ? build() : null;
    $('design-select').value = key;
    store.set('design', key);
    draw();
  }
  document.addEventListener('timer:tick', (e) => draw(e.detail));

  /* ---------- identities ---------- */
  const themes = { pop: 'Pop brutal', midnight: 'Midnight', ocean: 'Ocean calm', forest: 'Forest study', sunset: 'Sunset café', mono: 'Black & white' };
  function setTheme(key) {
    if (!themes[key]) key = 'pop';
    document.body.dataset.theme = key;
    $('theme-select').value = key;
    store.set('theme', key);
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--paper').trim();
  }

  const fill = (el, entries) => entries.forEach(([value, label]) => el.add(new Option(label, value)));
  fill($('design-select'), Object.entries(designs).map(([k, v]) => [k, v[0]]));
  fill($('theme-select'), Object.entries(themes));
  $('design-select').onchange = (e) => setDesign(e.target.value);
  $('theme-select').onchange = (e) => setTheme(e.target.value);
  setTheme(store.get('theme'));
  setDesign(store.get('design'));

  /* ---------- rooms (host controls, guests follow) ---------- */
  const PREFIX = 'ticktick-room-';
  let peer = null, guests = new Set(), isHost = false, heartbeat = 0;
  const say = (msg) => { $('room-status').textContent = msg; };
  const show = (code) => { $('room-join').hidden = !!code; $('room-active').hidden = !code; $('room-code').textContent = code || ''; };
  const broadcast = () => guests.forEach((c) => c.open && c.send(window.TickTick.snapshot()));
  const count = () => say(`You’re the host. ${guests.size} watching.`);

  function leave(msg = 'Create a room, or enter a friend’s code.') {
    const old = peer;
    peer = null; isHost = false; guests = new Set();
    clearInterval(heartbeat);
    old?.destroy();
    window.TickTick.setLocked(false);
    show(''); say(msg);
  }
  function open(id) {
    if (!window.Peer) { say('Rooms couldn’t load. Check your connection and refresh.'); return null; }
    leave('Connecting…');
    $('room-join').hidden = true;
    peer = id ? new Peer(id) : new Peer();
    const mine = peer;
    peer.on('error', (err) => {
      if (peer !== mine) return;
      leave(err.type === 'peer-unavailable' ? 'No room has that code. Check it and try again.' : 'Connection failed. Try again.');
    });
    peer.on('disconnected', () => { if (peer === mine && !mine.destroyed) mine.reconnect(); });
    return peer;
  }
  function host() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => abc[n % abc.length]).join('');
    if (!open(PREFIX + code)) return;
    isHost = true;
    peer.on('open', () => { show(code); count(); heartbeat = setInterval(broadcast, 3000); });
    peer.on('connection', (c) => {
      c.on('open', () => { guests.add(c); c.send(window.TickTick.snapshot()); count(); });
      c.on('close', () => { if (guests.delete(c)) count(); });
    });
  }
  function join(code) {
    code = code.trim().toUpperCase();
    if (!code || !open()) return;
    const mine = peer;
    mine.on('open', () => {
      const c = mine.connect(PREFIX + code, { reliable: true });
      c.on('open', () => { window.TickTick.setLocked(true); show(code); say('Joined. The host controls the timer.'); });
      c.on('data', (s) => {
        if (peer === mine && Number.isFinite(s?.d) && Number.isFinite(s?.r)) window.TickTick.apply({ d: s.d, r: s.r, run: !!s.run });
      });
      c.on('close', () => { if (peer === mine) leave('The host closed the room.'); });
    });
  }
  // only real state changes are pushed; the heartbeat corrects drift
  document.addEventListener('timer:state', () => { if (isHost) broadcast(); });
  $('room-create').onclick = host;
  $('room-form').onsubmit = (e) => { e.preventDefault(); join($('room-input').value); };
  $('room-leave').onclick = () => leave();
  $('room-copy').onclick = async () => {
    const url = `${location.origin}${location.pathname}?room=${$('room-code').textContent}`;
    try { await navigator.clipboard.writeText(url); say('Invite link copied.'); } catch { say(url); }
  };
  const invited = new URLSearchParams(location.search).get('room');
  if (invited) join(invited);
})();
