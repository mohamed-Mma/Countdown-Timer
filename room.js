/* Shared rooms: the host controls the timer, guests follow. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const PREFIX = 'ticktick-room-';
  const IDLE = 'Create a room or enter a code';
  let peer = null, guests = new Set(), isHost = false, heartbeat = 0;

  const say = (msg) => { $('room-status').textContent = msg; };
  const show = (code) => { $('room-join').hidden = !!code; $('room-active').hidden = !code; $('room-code').textContent = code || ''; };
  const broadcast = () => guests.forEach((c) => c.open && c.send(window.Timer.snapshot()));
  const count = () => say(`You are the host. ${guests.size} watching`);

  // without this, a refresh after leaving rejoins the old room
  const clearInvite = () => history.replaceState(null, '', location.pathname);

  function leave(msg = IDLE) {
    const old = peer;
    peer = null; isHost = false; guests = new Set();
    clearInterval(heartbeat);
    old?.destroy();
    window.Timer.setLocked(false);
    show(''); say(msg);
  }
  function open(id) {
    if (!window.Peer) { say('Rooms could not load. Check your connection and refresh'); return null; }
    leave();
    say('Connecting…');
    $('room-join').hidden = true;
    peer = id ? new window.Peer(id) : new window.Peer();
    const mine = peer;
    peer.on('error', (err) => {
      if (peer !== mine) return;
      clearInvite();
      leave(err.type === 'peer-unavailable' ? 'No room has that code' : 'Connection failed. Try again');
    });
    peer.on('disconnected', () => { if (peer === mine && !mine.destroyed) mine.reconnect(); });
    return peer;
  }
  function host() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => abc[n % abc.length]).join('');
    if (!open(PREFIX + code)) return;
    isHost = true;
    // "open" fires again after a reconnect, so reset the heartbeat
    peer.on('open', () => { show(code); count(); clearInterval(heartbeat); heartbeat = setInterval(broadcast, 3000); });
    peer.on('connection', (c) => {
      c.on('open', () => { guests.add(c); c.send(window.Timer.snapshot()); count(); });
      c.on('close', () => { if (guests.delete(c)) count(); });
    });
  }
  function join(code) {
    code = code.trim().toUpperCase();
    if (!code || !open()) return;
    const mine = peer;
    let joined = false;
    mine.on('open', () => {
      if (joined) return;
      joined = true;
      const c = mine.connect(PREFIX + code, { reliable: true });
      c.on('open', () => { window.Timer.setLocked(true); show(code); say('Joined. The host controls the timer'); });
      c.on('data', (s) => {
        const ok = Number.isFinite(s?.d) && Number.isFinite(s?.r) && s.d > 0 && s.r >= 0 && s.r <= s.d;
        if (peer === mine && ok) window.Timer.apply({ d: s.d, r: s.r, run: !!s.run });
      });
      c.on('close', () => { if (peer === mine) { clearInvite(); leave('The host closed the room'); } });
    });
  }

  document.addEventListener('timer:state', () => { if (isHost) broadcast(); });
  $('room-create').onclick = host;
  $('room-form').onsubmit = (e) => { e.preventDefault(); window.Timer.unlockAudio(); join($('room-input').value); };
  $('room-leave').onclick = () => { clearInvite(); leave(); };
  $('room-copy').onclick = async () => {
    const url = `${location.origin}${location.pathname}?room=${$('room-code').textContent}`;
    try { await navigator.clipboard.writeText(url); say('Invite link copied'); } catch { say(url); }
  };
  // a guest who arrived by link needs one tap before the alarm can sound
  document.addEventListener('pointerdown', () => window.Timer.unlockAudio(), { once: true });
  const invited = new URLSearchParams(location.search).get('room');
  if (invited) join(invited);
})();
