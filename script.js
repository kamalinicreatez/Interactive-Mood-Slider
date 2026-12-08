(() => {
  const moods = ['sad', 'confuse', 'happy'], pos = [.12, .5, .88];
  const stage = document.getElementById('stage'), label = document.getElementById('label'),
    slider = document.getElementById('slider'), knob = document.getElementById('knob'),
    eyes = document.querySelector('.eyes'), mute = document.getElementById('mute');
  let idx = 1, muted = false, ctx = null, dragging = false;

  // build the dots between the three tick marks
  [.12, .5, .88].forEach((p, i) => { const t = document.createElement('span'); t.className = 'tick' + (i === 1 ? ' mid' : ''); t.style.left = p * 100 + '%'; slider.appendChild(t); });
  [.2, .28, .36, .44, .56, .64, .72, .8].forEach(p => { const d = document.createElement('span'); d.className = 'dot'; d.style.left = p * 100 + '%'; slider.appendChild(d); });

  // ---- sounds (Web Audio, no files needed) ----
  const audio = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)());
  function tone(f0, f1, t, dur, type, vol, lp) {
    const c = audio(), o = c.createOscillator(), g = c.createGain(); let out = g;
    o.type = type; o.frequency.setValueAtTime(f0, c.currentTime + t);
    o.frequency.exponentialRampToValueAtTime(f1, c.currentTime + t + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime + t);
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t + .03);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + dur);
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + dur + .05);
    return o;
  }
  const sounds = {
    sad() { tone(330, 150, 0, .9, 'sawtooth', .16, 650); tone(250, 110, .25, .8, 'sawtooth', .1, 500); tone(180, 90, .6, .7, 'triangle', .12); },
    confuse() { tone(392, 300, 0, .22, 'triangle', .22); tone(300, 480, .26, .35, 'triangle', .22); tone(480, 440, .62, .15, 'sine', .12); },
    happy() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, i * .09, .22, 'triangle', .2)); tone(1568, 1760, .42, .3, 'sine', .12); tone(1319, 1319, .5, .25, 'sine', .08); }
  };

  function setMood(i, silent) {
    if (i === idx && !silent) return;
    idx = i;
    label.classList.add('swap');
    setTimeout(() => { label.textContent = moods[idx]; label.classList.remove('swap'); }, 220);
    stage.dataset.mood = moods[idx];
    slider.setAttribute('aria-valuenow', idx);
    slider.setAttribute('aria-valuetext', moods[idx]);
    if (!muted && !silent) sounds[moods[idx]]();
  }
  const snap = () => knob.style.left = pos[idx] * 100 + '%';
  const ratio = e => { const r = slider.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
  const nearest = r => pos.reduce((b, p, i) => Math.abs(p - r) < Math.abs(pos[b] - r) ? i : b, 0);

  slider.addEventListener('pointerdown', e => {
    audio().resume(); dragging = true; slider.classList.add('drag'); slider.setPointerCapture(e.pointerId);
    const r = ratio(e); knob.style.left = Math.min(.88, Math.max(.12, r)) * 100 + '%'; setMood(nearest(r));
  });
  slider.addEventListener('pointermove', e => {
    if (!dragging) return; const r = ratio(e);
    knob.style.left = Math.min(.88, Math.max(.12, r)) * 100 + '%'; setMood(nearest(r));
  });
  const end = () => { if (!dragging) return; dragging = false; slider.classList.remove('drag'); snap(); };
  slider.addEventListener('pointerup', end); slider.addEventListener('pointercancel', end);
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { audio().resume(); setMood(Math.min(2, idx + 1)); snap(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { audio().resume(); setMood(Math.max(0, idx - 1)); snap(); }
  });
  mute.addEventListener('click', () => { muted = !muted; mute.textContent = muted ? '🔇' : '🔊'; mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); });

  // blinking
  (function blink() { setTimeout(() => { eyes.classList.add('blink'); setTimeout(() => { eyes.classList.remove('blink'); blink(); }, 130); }, 2500 + Math.random() * 2500); })();

  setMood(1, true); snap();
})();
