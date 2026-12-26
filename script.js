(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const ui = {
    hours: $('hours'), minutes: $('minutes'), seconds: $('seconds'),
    start: $('start-btn'), startLabel: $('start-label'), reset: $('reset-btn'),
    status: $('status-text'), statusDot: $('status-dot'), stage: $('timer-stage'),
    fill: $('progress-fill'), form: $('time-form'),
    inputHours: $('input-hours'), inputMinutes: $('input-minutes'), inputSeconds: $('input-seconds'),
    message: $('completion-message'), presets: [...document.querySelectorAll('.preset')]
  };

  let running = false;
  let durationMs = 10 * 60 * 1000;
  let remainingMs = durationMs;
  let startedAt = 0;
  let rafId = 0;
  let alarmTimeout = 0;
  let audioContext = null;
  let locked = false; // true for room guests

  const snapshot = () => ({ d: durationMs, r: getRemaining(), run: running });
  const emit = (name) => document.dispatchEvent(new CustomEvent(name, { detail: snapshot() }));

  const pad = (value) => String(value).padStart(2, '0');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function getRemaining() {
    return Math.max(0, remainingMs - (running ? performance.now() - startedAt : 0));
  }

  function formatTime(milliseconds) {
    const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
    return {
      hours: pad(Math.floor(totalSeconds / 3600)),
      minutes: pad(Math.floor((totalSeconds % 3600) / 60)),
      seconds: pad(totalSeconds % 60)
    };
  }

  function render() {
    const remaining = getRemaining();
    const time = formatTime(remaining);
    ui.hours.textContent = time.hours;
    ui.minutes.textContent = time.minutes;
    ui.seconds.textContent = time.seconds;
    const progress = durationMs > 0 ? ((durationMs - remaining) / durationMs) * 100 : 0;
    ui.fill.style.width = `${clamp(progress, 0, 100)}%`;
    emit('timer:tick');
    if (running && remaining <= 0) {
      finish();
      return;
    }
    if (running) rafId = requestAnimationFrame(render);
  }

  function updateControls() {
    const finished = remainingMs <= 0 && !running;
    ui.startLabel.textContent = running ? 'PAUSE TIMER' : (finished ? 'START AGAIN' : (remainingMs < durationMs ? 'RESUME TIMER' : 'START TIMER'));
    ui.start.querySelector('.play-icon').classList.toggle('pause-icon', running);
    ui.start.classList.toggle('is-running', running);
    ui.reset.disabled = running || remainingMs === durationMs;
    ui.status.textContent = running ? 'COUNTING DOWN' : (finished ? 'TIME IS UP!' : (remainingMs < durationMs ? 'PAUSED' : 'READY'));
    ui.statusDot.classList.toggle('is-active', running);
    ui.stage.classList.toggle('is-running', running);
    ui.stage.classList.toggle('is-finished', finished);
    ui.start.disabled = locked;
    if (locked) ui.reset.disabled = true;
    [...ui.presets, ...ui.form.elements].forEach((el) => { el.disabled = locked; });
    emit('timer:state');
  }

  function setDuration(milliseconds, updateInputs = true) {
    if (running) pause();
    durationMs = clamp(milliseconds, 1000, 99 * 3600 * 1000 + 59 * 60 * 1000 + 59 * 1000);
    remainingMs = durationMs;
    ui.message.textContent = '';
    clearTimeout(alarmTimeout);
    if (updateInputs) {
      const totalSeconds = Math.round(durationMs / 1000);
      ui.inputHours.value = Math.floor(totalSeconds / 3600);
      ui.inputMinutes.value = Math.floor((totalSeconds % 3600) / 60);
      ui.inputSeconds.value = totalSeconds % 60;
    }
    ui.presets.forEach((button) => button.classList.toggle('is-selected', durationMs === Number(button.dataset.minutes) * 60000));
    render();
    updateControls();
  }

  function start() {
    if (running) return;
    if (remainingMs <= 0) remainingMs = durationMs;
    ui.message.textContent = '';
    running = true;
    startedAt = performance.now();
    cancelAnimationFrame(rafId);
    render();
    updateControls();
  }

  function pause() {
    if (!running) return;
    remainingMs = getRemaining();
    running = false;
    cancelAnimationFrame(rafId);
    render();
    updateControls();
  }

  function toggle() { if (locked) return; running ? pause() : start(); }

  function playAlarm() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      audioContext = audioContext || new AudioCtx();
      if (audioContext.state === 'suspended') audioContext.resume();
      [0, 0.22, 0.44].forEach((delay) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'square';
        oscillator.frequency.value = 660;
        gain.gain.setValueAtTime(0.0001, audioContext.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.16, audioContext.currentTime + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + delay + 0.18);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(audioContext.currentTime + delay);
        oscillator.stop(audioContext.currentTime + delay + 0.2);
      });
    } catch (_) { /* Audio is optional; the visual alert still works. */ }
  }

  function finish() {
    running = false;
    remainingMs = 0;
    cancelAnimationFrame(rafId);
    render();
    ui.message.textContent = 'TIME IS UP — NICE WORK! ✳';
    updateControls();
    playAlarm();
  }

  function reset() {
    if (running || locked) return;
    remainingMs = durationMs;
    ui.message.textContent = '';
    clearTimeout(alarmTimeout);
    render();
    updateControls();
  }

  ui.start.addEventListener('click', toggle);
  ui.reset.addEventListener('click', reset);
  ui.form.addEventListener('submit', (event) => {
    event.preventDefault();
    const hours = clamp(Number.parseInt(ui.inputHours.value, 10) || 0, 0, 99);
    const minutes = clamp(Number.parseInt(ui.inputMinutes.value, 10) || 0, 0, 59);
    const seconds = clamp(Number.parseInt(ui.inputSeconds.value, 10) || 0, 0, 59);
    const total = ((hours * 3600) + (minutes * 60) + seconds) * 1000;
    if (total < 1000) {
      ui.message.textContent = 'Choose at least one second.';
      return;
    }
    setDuration(total);
  });
  ui.presets.forEach((button) => button.addEventListener('click', () => setDuration(Number(button.dataset.minutes) * 60000)));

  document.addEventListener('keydown', (event) => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName))) return;
    if (event.code === 'Space') { event.preventDefault(); toggle(); }
    else if (event.key.toLowerCase() === 'r' && !running) reset();
  });

  window.TickTick = {
    snapshot,
    setLocked(value) { locked = value; updateControls(); },
    apply(s) { // state received from the room host
      const wasDone = remainingMs <= 0;
      cancelAnimationFrame(rafId);
      durationMs = s.d; remainingMs = s.r; running = s.run; startedAt = performance.now();
      if (!wasDone && !running && remainingMs <= 0) { finish(); return; }
      if (remainingMs > 0) ui.message.textContent = '';
      render();
      updateControls();
    }
  };

  render();
  updateControls();
})();
