// SPDX-License-Identifier: GPL-3.0-only
// Telegram Web A RoundVideo and useRoundVideoSeek, adapted 2026-12-30.
// Standalone HTMLMediaElement player. Full credits, changes and sources in NOTICE.txt.
'use strict';

const params = new URLSearchParams(location.hash.slice(1));
const container = document.querySelector('.RoundVideo');
const player = container.querySelector('video');
const toggle = document.querySelector('#play');
const audio = document.querySelector('#audio');
const progress = document.querySelector('.progress');
const circle = document.querySelector('.progress-circle');
const thumb = document.querySelector('.progress-thumb');
const time = document.querySelector('#time');
const error = document.querySelector('#error');

const PROGRESS_CENTER = 120;
const PROGRESS_MARGIN = 6;
const PROGRESS_CIRCUMFERENCE = (PROGRESS_CENTER - PROGRESS_MARGIN) * 2 * Math.PI;
const FULL_TURN = Math.PI * 2;
const QUARTER_TURN = Math.PI / 2;
const PROGRESS_MIDPOINT = 0.5;
const SEEK_STEP = 5;
const SEEK_END_OFFSET = 0.01;
const SEEK_WRAP_THRESHOLD = 0.9;
let drag;
let animation = 0;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));

function getRingPoint(progress, center, radius) {
  const angle = progress * FULL_TURN - QUARTER_TURN;
  return { x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius };
}

function hasDuration(playerEl) {
  return Boolean(playerEl && Number.isFinite(playerEl.duration) && playerEl.duration > 0);
}

function getSeekPoint(e) {
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
  return {
    x: (e.clientX - left) / width - PROGRESS_MIDPOINT,
    y: (e.clientY - top) / height - PROGRESS_MIDPOINT,
  };
}

function getSeekAngle({ x, y }) {
  const angle = Math.atan2(x, -y) / FULL_TURN;
  return angle < 0 ? angle + 1 : angle;
}

function getSeekTime(playerEl, progress) {
  return Math.min(progress * playerEl.duration, Math.max(0, playerEl.duration - SEEK_END_OFFSET));
}

function isCrossingTop(from, to) {
  if ((from.x < 0) === (to.x < 0)) return false;

  // The segment between pointer events meets the vertical axis above the center
  return from.y - (from.x * (to.y - from.y)) / (to.x - from.x) < 0;
}

function durationText(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function draw(value) {
  const duration = hasDuration(player) ? player.duration : 0;
  const current = Math.floor(value * duration);
  const strokeDashOffset = PROGRESS_CIRCUMFERENCE - value * PROGRESS_CIRCUMFERENCE;
  circle.setAttribute('stroke-dashoffset', String(strokeDashOffset));
  const { x, y } = getRingPoint(value, PROGRESS_CENTER, PROGRESS_CENTER - PROGRESS_MARGIN);
  thumb.setAttribute('cx', String(x));
  thumb.setAttribute('cy', String(y));
  if (Number(progress.getAttribute('aria-valuenow')) !== current || !progress.hasAttribute('aria-valuetext')) {
    time.textContent = durationText(current);
    progress.setAttribute('aria-valuenow', String(current));
    progress.setAttribute('aria-valuetext', time.textContent);
  }
}

function tick() {
  cancelAnimationFrame(animation);
  if (!drag && hasDuration(player)) draw(player.currentTime / player.duration);
  if (drag || player.paused || player.ended || player.error) return;
  if (player.readyState >= player.HAVE_FUTURE_DATA) animation = requestAnimationFrame(tick);
}

function sync() {
  const paused = player.paused || player.ended || Boolean(player.error);
  const canSeek = hasDuration(player) && !player.error;
  // Keep the last frame during buffering and seeks, including while paused.
  if (player.error || !player.readyState) container.classList.remove('has-frame');
  else if (player.readyState >= player.HAVE_CURRENT_DATA) container.classList.add('has-frame');
  container.setAttribute('aria-busy', String(!paused && player.readyState < player.HAVE_FUTURE_DATA));
  progress.setAttribute('aria-disabled', String(!canSeek));
  container.classList.toggle('paused', paused);
  container.classList.toggle('muted', player.muted);
  toggle.setAttribute('aria-label', params.get(paused ? 'play' : 'pause') || '▶ / Ⅱ');
  audio.setAttribute('aria-label', params.get(player.muted ? 'unmute' : 'mute') || '♫');
  progress.setAttribute('aria-valuemax', String(hasDuration(player) ? Math.ceil(player.duration) : 0));
  tick();
}

function play() {
  if (player.error) {
    error.hidden = true;
    player.load();
  }
  player.play().catch(sync);
  sync();
}

toggle.addEventListener('click', () => (player.paused || player.error) ? play() : player.pause());
audio.addEventListener('click', () => { player.muted = !player.muted; });
for (const name of ['play', 'playing', 'pause', 'ended', 'loadedmetadata', 'loadeddata', 'waiting', 'canplay', 'volumechange', 'seeked']) {
  player.addEventListener(name, sync);
}
player.addEventListener('error', () => {
  error.textContent = params.get('retry') || '↻';
  error.hidden = false;
  sync();
});

progress.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || drag || !hasDuration(player)) return;
  event.preventDefault();
  progress.setPointerCapture(event.pointerId);
  const point = getSeekPoint(event);
  const angle = getSeekAngle(point);
  const current = player.currentTime / player.duration;
  // The closest endpoint wins near 12 o'clock.
  const turns = Math.abs(angle - current) > SEEK_WRAP_THRESHOLD ? Math.sign(current - angle) : 0;
  drag = { pointerId: event.pointerId, point, turns, progress: clamp(angle + turns, 0, 1), resume: !player.paused };
  player.pause();
  draw(drag.progress);
});

function move(event) {
  const state = drag;
  if (!state || state.pointerId !== event.pointerId) return;
  const point = getSeekPoint(event);
  if (isCrossingTop(state.point, point)) {
    state.turns = clamp(state.turns + (point.x < 0 ? -1 : 1), -1, 1);
  }
  state.point = point;
  state.progress = clamp(getSeekAngle(point) + state.turns, 0, 1);
  draw(state.progress);
  if (!player.seeking) player.currentTime = getSeekTime(player, state.progress);
}

// On a fast ring swipe Chromium can treat the release as momentum scrolling
// and swallow the next tap, even outside the frame. Only claim a single
// touch while dragging the ring. Leave other gestures to the browser.
progress.addEventListener('touchmove', (event) => {
  if (drag && event.touches.length === 1 && event.cancelable) event.preventDefault();
}, { passive: false });

progress.addEventListener('pointermove', move);
function finish(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;
  if (event.type === 'pointerup') move(event);
  const { resume, progress: value } = drag;
  drag = undefined;
  if (hasDuration(player)) player.currentTime = getSeekTime(player, value);
  if (resume) play();
  sync();
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) progress.addEventListener(name, finish);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && parent !== window) {
    parent.postMessage('close-media', location.origin);
    return;
  }
  if (event.key === ' ' && !event.target.closest('button, a')) {
    event.preventDefault();
    toggle.click();
    return;
  }
  if (drag || !hasDuration(player)) return;
  let target;
  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowDown': target = player.currentTime - SEEK_STEP; break;
    case 'ArrowRight':
    case 'ArrowUp': target = player.currentTime + SEEK_STEP; break;
    case 'Home': target = 0; break;
    case 'End': target = player.duration; break;
    default: return;
  }
  event.preventDefault();
  player.currentTime = clamp(target, 0, Math.max(0, player.duration - SEEK_END_OFFSET));
  draw(player.currentTime / player.duration);
});

document.documentElement.lang = params.get('lang') || 'uz';
progress.setAttribute('aria-label', params.get('seek') || '↔');
circle.setAttribute('stroke-dasharray', String(PROGRESS_CIRCUMFERENCE));
draw(0);
sync();
// Never pass a URL received from the host directly to a media element.
// Compose it from an immutable origin and one validated file name.
const src = params.get('src') || '';
const local = /^\/videos\/testimonials\/([a-z0-9-]+\.mp4)$/.exec(src);
const upload = /^https:\/\/cdn\.sanity\.io\/files\/h6ymmj0v\/production\/([a-zA-Z0-9_-]+\.(?:mp4|webm|mov))$/.exec(src);
if (local) {
  player.src = '/videos/testimonials/' + encodeURIComponent(local[1]);
  play();
} else if (upload) {
  player.src = 'https://cdn.sanity.io/files/h6ymmj0v/production/' + encodeURIComponent(upload[1]);
  play();
} else {
  error.textContent = params.get('retry') || '↻';
  error.hidden = false;
}
window.addEventListener('pagehide', () => player.pause());
