(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const presets = [...document.querySelectorAll('.preset')];
  const inputs = ['input-hours', 'input-minutes', 'input-seconds'].map($);
  const MAX_MS = (99 * 3600 + 59 * 60 + 59) * 1000;

  let durationMs = 20 * 60 * 1000;
  let remainingMs = durationMs;
  let endAt = 0;            // wall-clock time, stays correct if the tab sleeps
  let running = false;
  let ticker = 0;
  let endTimer = 0;
  let audio = null;
  let locked = false;       // true for room guests

  const pad = (n) => String(n).padStart(2, '0');
  const remaining = () => (running ? Math.max(0, endAt - Date.now()) : remainingMs);
  const snapshot = () => ({ d: durationMs, r: remaining(), run: running });

  /* ---------- dot-matrix digits ---------- */
  const GLYPHS = {
    0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
    2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
    4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
    6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
    8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
    ':': '0 0 1 0 1 0 0'
  };
  function dots(el, text) {
    if (el.dataset.text === text) return;
    el.dataset.text = text;
    let x = 0, circles = '';
    for (const ch of text) {
      const rows = GLYPHS[ch].split(' ');
      rows.forEach((row, y) => [...row].forEach((bit, i) => {
        if (bit === '1') circles += `<circle cx="${x + i + 0.5}" cy="${y + 0.5}" r="0.43"/>`;
      }));
      x += rows[0].length + 1;
    }
    el.innerHTML = `<svg viewBox="0 0 ${x - 1} 7" role="img" aria-label="${text}">${circles}</svg>`;
  }

  /* ---------- rendering ---------- */
  const strip = $('strip');
  strip.innerHTML = '<i></i>'.repeat(20);

  function render() {
    const left = remaining();
    const total = Math.ceil(left / 1000);
    const h = Math.floor(total / 3600);
    const text = `${h ? `${h}:` : ''}${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
    const fraction = left / durationMs;
    const percent = Math.floor((1 - fraction) * 100);
    const finished = left === 0;
    const paused = !running && !finished && left < durationMs;

    $('time').textContent = text;
    $('time').classList.toggle('long', h > 0);
    document.title = running ? `${text} · Countdown Timer` : 'Countdown Timer';

    const arc = $('arc');
    arc.style.strokeDasharray = `${fraction * 100} 100`;
    arc.style.strokeDashoffset = -(1 - fraction) * 100;
    arc.style.visibility = finished ? 'hidden' : 'visible';

    dots($('percent'), String(percent));
    [...strip.children].forEach((bar, i) => bar.classList.toggle('on', i < Math.round(percent / 5)));

    const end = new Date(finished && endAt ? endAt : Date.now() + left);
    dots($('ends'), `${end.getHours() % 12 || 12}:${pad(end.getMinutes())}`);
    $('ampm').textContent = end.getHours() < 12 ? 'AM' : 'PM';
    $('ends-note').textContent = running ? 'today' : finished ? 'finished' : paused ? 'if resumed now' : 'if started now';
    if (running && end.getDate() !== new Date().getDate()) $('ends-note').textContent = 'on a later day';

    $('widget').classList.toggle('running', running);
    $('widget').classList.toggle('finished', finished);
    const status = finished ? 'Time is up' : paused ? 'Paused' : 'Timer';
    if ($('status').textContent !== status) $('status').textContent = status;
    $('start-btn').setAttribute('aria-label', running ? 'Pause' : paused ? 'Resume' : 'Start');
    $('start-btn').disabled = locked;
    $('stop-btn').disabled = locked || (!running && left === durationMs);
    [...presets, ...$('time-form').elements].forEach((el) => { el.disabled = locked; });
    presets.forEach((b) => b.setAttribute('aria-pressed', durationMs === b.dataset.minutes * 60000));
  }

  // tells the room code that the state really changed
  function changed() {
    render();
    document.dispatchEvent(new CustomEvent('timer:state'));
  }

  /* ---------- timer ---------- */
  function halt() {
    clearInterval(ticker);
    clearTimeout(endTimer);
    running = false;
  }

  function run() {
    halt();
    running = true;
    endAt = Date.now() + remainingMs;
    ticker = setInterval(tick, 200);
    endTimer = setTimeout(tick, remainingMs); // background tabs throttle intervals
  }

  function tick() {
    if (!running) return;
    if (remaining() > 0) { render(); return; }
    halt();
    remainingMs = 0;
    changed();
    alarm();
  }

  function toggle() {
    if (locked) return;
    unlockAudio();
    if (running) {
      remainingMs = remaining();
      halt();
    } else {
      remainingMs = remainingMs || durationMs;
      run();
    }
    changed();
  }

  function stop() {
    if (locked) return;
    halt();
    remainingMs = durationMs;
    changed();
  }

  function setDuration(ms) {
    if (locked) return;
    durationMs = Math.min(ms, MAX_MS);
    const s = durationMs / 1000;
    [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { inputs[i].value = v; });
    stop();
  }

  /* ---------- sound ---------- */
  // browsers only allow audio that was enabled by a click or key press
  function unlockAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = audio || new Ctx();
    if (audio.state !== 'running') audio.resume();
  }

  function alarm() {
    if (!audio) return;
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const t = audio.currentTime + delay;
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  /* ---------- events ---------- */
  $('start-btn').addEventListener('click', toggle);
  $('stop-btn').addEventListener('click', stop);
  presets.forEach((b) => b.addEventListener('click', () => setDuration(b.dataset.minutes * 60000)));

  $('time-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const [h, m, s] = inputs.map((input) => Number(input.value || 0));
    const valid = [h, m, s].every((v) => Number.isInteger(v) && v >= 0) && h <= 99 && m <= 59 && s <= 59 && h + m + s > 0;
    $('form-error').textContent = valid ? '' : 'Use up to 99 hours, 59 minutes, 59 seconds (at least 1 second).';
    if (valid) setDuration((h * 3600 + m * 60 + s) * 1000);
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (['INPUT', 'BUTTON'].includes(event.target.tagName)) return;
    if (event.code === 'Space') { event.preventDefault(); toggle(); }
    else if (event.code === 'KeyR') stop(); // physical key, works on Arabic layout
  });
  document.addEventListener('visibilitychange', () => (running ? tick() : render()));
  setInterval(() => { if (!running) render(); }, 10000); // keeps "Ends at" current

  window.Timer = {
    snapshot,
    unlockAudio,
    setLocked(value) { locked = value; render(); },
    apply(s) { // state received from the room host
      const wasDone = remaining() === 0;
      halt();
      durationMs = s.d;
      remainingMs = s.r;
      if (s.run && s.r > 0) run();
      render();
      if (!wasDone && s.r === 0) alarm();
    }
  };

  render();
})();
