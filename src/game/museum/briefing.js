import { lines } from './intro-dialogue.js';
import { introDuration as duration, introHasActor, setIntroOpen, setIntroTime } from './intro-camera.js';

const briefingKey = 'skate.museum.film.v2';
export function mountBriefing({ lockInput }) {
  let pending = true;
  try { pending = localStorage.getItem(briefingKey) !== 'read'; } catch { /* Session only. */ }
  const dialog = document.createElement('dialog');
  dialog.className = 'museum-briefing';
  dialog.lang = 'fr';
  dialog.setAttribute('aria-label', 'Le retour de Pilou · Introduction du musée');
  dialog.innerHTML = `<button class="film-launch" type="button" hidden>Commencer la visite <span aria-hidden="true">→</span></button>
    <button class="film-skip" type="button" aria-label="Passer la cinématique">Passer <span aria-hidden="true">›</span></button>
    <div class="film-caption"><small>Pilou · Gardien du musée</small><p></p></div>`;
  document.body.append(dialog);
  const launch = dialog.querySelector('.film-launch'), subtitle = dialog.querySelector('p');
  const voice = new Audio(new URL('../../../assets/audio/narration/pilou-intro-fr.mp3', import.meta.url).href);
  voice.preload = 'none';
  let generation = 0, frame, lastFrame, opened, time, cue, started, blocked, failed;
  let previousAudioTime, lastProgress;
  function play() {
    const current = generation;
    started = true; blocked = false; launch.hidden = true;
    lastProgress = performance.now();
    voice.play().catch(error => {
      if (current !== generation || !dialog.open || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        blocked = true;
        launch.hidden = false;
        launch.focus({ preventScroll: true });
      } else {
        failed = true; // Keep the subtitled film playable if the recording is damaged.
      }
    });
  }
  function tick(now) {
    if (!dialog.open) return;
    const dt = Math.min(.12, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (!document.hidden) {
      if (!started && (introHasActor() || now - opened > 3500)) play();
      if (started && !blocked) {
        const sample = voice.currentTime;
        if (sample !== previousAudioTime) { lastProgress = now; previousAudioTime = sample; }
        if (!failed && now - lastProgress > 8000) { failed = true; voice.pause(); }
        if (failed) time += dt;
        else if (!voice.paused && voice.readyState >= 2 && sample > 0) {
          time = sample;
        }
        if (failed && time >= duration) { close(true); return; }
      }
    }
    setIntroTime(time);
    const line = lines.findLastIndex(([t]) => t <= time);
    if (line !== cue) { cue = line; subtitle.textContent = lines[line][1]; }
    frame = requestAnimationFrame(tick);
  }
  function visibility() {
    if (document.hidden) voice.pause();
    else {
      lastFrame = lastProgress = performance.now();
      if (started && !blocked && !failed) play();
    }
  }
  function open(event) {
    if (dialog.open) return;
    generation++;
    time = previousAudioTime = 0; cue = -1; started = blocked = failed = false;
    opened = lastFrame = performance.now(); launch.hidden = true;
    document.body.classList.add('show-museum-film');
    dialog.showModal();
    lockInput(true); setIntroOpen(true);
    document.addEventListener('visibilitychange', visibility);
    if (event?.isTrusted) play();
    tick(lastFrame);
  }
  function close(remember) {
    if (!dialog.open) return;
    generation++;
    cancelAnimationFrame(frame); voice.pause(); voice.currentTime = 0;
    document.removeEventListener('visibilitychange', visibility);
    setIntroOpen(false); dialog.close(); document.body.classList.remove('show-museum-film');
    lockInput(false);
    if (remember) {
      pending = false;
      try { localStorage.setItem(briefingKey, 'read'); } catch { /* Session only. */ }
    }
  }
  voice.addEventListener('ended', () => close(true));
  launch.addEventListener('click', play);
  dialog.querySelector('.film-skip').addEventListener('click', () => close(true));
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.addEventListener('keydown', event => event.stopPropagation());
  return { open, update(inPark, playable) {
    if (!inPark) { close(false); return; }
    if (pending && playable && !dialog.open && !document.querySelector('.ls-root, dialog[open]')) open();
  }, dispose() { close(false); dialog.remove(); } };
}
