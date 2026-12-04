// Carta de Karla para Jonas — hecha para que nunca desaparezca.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const HEART_PATH = 'M12.2 20.6c-.4-.3-7.6-5-9.4-9.6C1.4 7.6 3.4 4.3 6.7 4.4c2.3.1 3.8 1.6 5.2 3.4 1.2-2 2.8-3.5 5.2-3.6 3.3-.1 5.2 3.4 3.8 6.9-1.9 4.7-8.3 9.2-8.7 9.5z';
  const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="currentColor"/></svg>`;

  // Aleatorio con semilla: la carta se ve siempre igual
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

  /* ---------- corazones flotando en la manta ---------- */
  if (!reduced) {
    const fh = $('.float-hearts');
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      const size = 10 + Math.random() * 22;
      s.innerHTML = HEART;
      s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
        `animation-duration:${16 + Math.random() * 16}s;animation-delay:${-Math.random() * 32}s;opacity:${(0.06 + Math.random() * 0.14).toFixed(2)}`;
      fh.append(s);
    }
  }

  /* ---------- letra a mano: cada palabra un poquito chueca ---------- */
  const wrap = (node) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(document.createTextNode(' ')); return; }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = t;
          s.style.transform = `translateY(${(rnd() * 2.4 - 1.2).toFixed(1)}px) rotate(${(rnd() * 3 - 1.5).toFixed(1)}deg)`;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.matches('button,.psst')) wrap(n);
    }
  };
  $$('#s1 p, #s2 p').forEach(wrap);

  /* ---------- bordes rasgados ---------- */
  const tornPoints = (side) => {
    const pts = [];
    if (side === 'left') {
      pts.push('14px 0', '100% 0', '100% 100%', '10px 100%');
      for (let y = 100; y >= 0; y -= 1.6) pts.push(`${(rnd() * 12 + (rnd() < 0.15 ? 6 : 0)).toFixed(1)}px ${y.toFixed(1)}%`);
    } else {
      for (let x = 0; x <= 100; x += 2.5) pts.push(`${x}% ${(rnd() * 5).toFixed(1)}px`);
      pts.push('100% 100%', '0 100%');
    }
    return `polygon(${pts.join(',')})`;
  };
  $('#s1').style.clipPath = tornPoints('left');
  const topEdge = tornPoints('top');
  $('#s2').style.clipPath = topEdge;
  $('#s2back').style.clipPath = topEdge; // visto desde atrás queda espejado, como el papel real

  /* ---------- tinta que se transparenta en el reverso ---------- */
  const ghost = $('.ghost');
  $$('#s2 p').forEach((p) => {
    const c = p.cloneNode(true);
    c.querySelectorAll('button,.psst').forEach((e) => e.remove());
    ghost.append(c);
  });

  /* ---------- corazoncitos del margen (los que dibujó Karla) ---------- */
  const hearts = { s1: [3, 7.5, 10, 17, 20.5, 23, 29.5, 33, 35.5, 38, 43, 45.5, 48, 50.5], s2: [2, 4] };
  for (const [id, list] of Object.entries(hearts)) {
    const paper = document.getElementById(id);
    const specs = list.map((ln, i) => ({
      ln, i,
      r: (rnd() * 40 - 20).toFixed(0),
      d: (1.6 + rnd() * 1.4).toFixed(2),
      dl: (-rnd() * 3).toFixed(2),
    }));
    const place = () => {
      paper.querySelectorAll('.kheart').forEach((h) => h.remove());
      const lh = parseFloat(getComputedStyle(paper).lineHeight);
      const total = paper.clientHeight;
      specs.forEach(({ ln, i, r, d, dl }) => {
        const top = (ln / 52) * total;
        if (top > total - lh * 2) return;
        const h = document.createElement('span');
        h.className = 'kheart';
        h.innerHTML = HEART;
        h.style.top = `${top}px`;
        h.style.setProperty('--r', `${r}deg`);
        h.style.setProperty('--d', `${d}s`);
        h.style.setProperty('--dl', `${dl}s`);
        if (i % 3 === 1) h.style.right = '.95em';
        paper.append(h);
      });
    };
    new ResizeObserver(place).observe(paper);
  }

  /* ---------- música ---------- */
  const song = $('#song');
  const musicBtn = $('#music');
  const fadeTo = (target, ms = 2500) => {
    const from = song.volume, t0 = performance.now();
    const step = (t) => {
      const k = clamp((t - t0) / ms, 0, 1);
      song.volume = from + (target - from) * k;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const startMusic = () => {
    try { song.volume = 0; } catch (e) {}
    const p = song.play();
    if (p && p.then) p.then(() => fadeTo(0.85)).catch(() => musicBtn.classList.add('paused'));
  };
  musicBtn.addEventListener('click', () => {
    if (song.paused) { song.play().then(() => fadeTo(0.85, 800)).catch(() => {}); musicBtn.classList.remove('paused'); }
    else { song.pause(); musicBtn.classList.add('paused'); }
  });

  /* ---------- giroscopio (celular) y puntero (compu) ---------- */
  let gx = null, gy = null, px = null, py = null, lastMove = 0;
  const enableGyro = () => {
    addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      gx = clamp(e.gamma / 25, -1, 1);
      gy = clamp((e.beta - 50) / 25, -1, 1);
    }, { passive: true });
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY; lastMove = performance.now();
  }, { passive: true });

  /* ---------- el sobre ---------- */
  const scene = $('#scene');
  const env = $('#envelope');
  const desk = $('#desk');
  let envRx = 8, envRy = 0, opened = false;

  const envLoop = (t) => {
    if (!scene.isConnected) return;
    let tx = 8 + Math.sin(t / 1800) * 4, ty = Math.sin(t / 2300) * 10;
    if (gx !== null) { tx = 8 - gy * 10; ty = gx * 16; }
    else if (px !== null && t - lastMove < 3000) {
      tx = 8 - (py / innerHeight - 0.5) * 22;
      ty = (px / innerWidth - 0.5) * 34;
    }
    envRx += (tx - envRx) * 0.06; envRy += (ty - envRy) * 0.06;
    env.style.setProperty('--rx', `${envRx.toFixed(2)}deg`);
    env.style.setProperty('--ry', `${envRy.toFixed(2)}deg`);
    requestAnimationFrame(envLoop);
  };
  requestAnimationFrame(envLoop);

  const burst = () => {
    if (reduced) return;
    const r = $('.seal').getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 26; i++) {
      const h = document.createElement('span');
      h.className = 'burst';
      h.innerHTML = HEART;
      h.style.left = `${cx}px`; h.style.top = `${cy}px`; h.style.position = 'fixed';
      const size = 10 + Math.random() * 16;
      h.style.width = h.style.height = `${size}px`;
      h.style.color = ['#ff8fa8', '#ffc4d3', '#e8415f', '#fff1f4'][i % 4];
      document.body.append(h);
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 180;
      h.animate([
        { transform: 'translate(-50%,-50%) scale(.2) rotate(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 60}px)) scale(1) rotate(${(Math.random() * 80 - 40).toFixed(0)}deg)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' })
        .finished.then(() => h.remove());
    }
  };

  const openEnvelope = async () => {
    if (opened) return;
    opened = true;
    // iPhone pide permiso para el giroscopio, y tiene que ser en este toque
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') enableGyro(); }).catch(() => {});
      } else enableGyro();
    } catch (e) {}
    startMusic();
    scene.classList.add('opening');
    env.classList.add('opening');
    burst();
    await wait(reduced ? 200 : 950);
    env.classList.add('opened');
    await wait(reduced ? 300 : 1400);
    scene.classList.add('gone');
    document.body.classList.remove('locked');
    scrollTo(0, 0);
    desk.classList.add('show');
    musicBtn.classList.add('show');
    requestAnimationFrame(sheetLoop);
    await wait(1400);
    scene.remove();
  };
  env.addEventListener('click', openEnvelope);
  env.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); } });

  /* ---------- efecto 3D de las hojas ---------- */
  const sheets = $$('.sheet .tilt').map((el, i) => ({ el, base: i ? 0.9 : -1.2, rx: 0, ry: 0, ph: i * 1.7 }));
  const sheetLoop = (t) => {
    for (const s of sheets) {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) continue;
      let nx, ny;
      if (gx !== null) { nx = gx; ny = gy; }
      else if (px !== null && t - lastMove < 4000) {
        nx = (px - (r.left + r.width / 2)) / (r.width / 2);
        ny = (py - (r.top + r.height / 2)) / (innerHeight / 2);
      } else {
        // si nadie la toca, la hoja "respira"
        nx = Math.sin(t / 2600 + s.ph) * 0.4;
        ny = Math.cos(t / 3200 + s.ph) * 0.3;
      }
      nx = clamp(nx, -1, 1); ny = clamp(ny, -1, 1);
      s.ry += (nx * 8 - s.ry) * 0.07;
      s.rx += (-ny * 6 - s.rx) * 0.07;
      s.el.style.transform = `rotate(${s.base}deg) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
      s.el.style.setProperty('--mx', `${(50 + s.ry * 5).toFixed(1)}%`);
      s.el.style.setProperty('--my', `${(32 - s.rx * 6).toFixed(1)}%`);
    }
    requestAnimationFrame(sheetLoop);
  };

  /* ---------- el mensaje oculto ---------- */
  const REPLY =
`Holi Karlita,

gracias por seguir creyendo en esto.

Yo no soy bueno escribiendo a mano; creo que esta es la forma en la que mejor hago las cosas. Así tu carta quedará para siempre y no se nos olvidará.

Bueno, tampoco se nos olvidará que le dijiste a un chico para volver un 4 de diciembre del 2026.

Te amo, mi niña enojona
(callateeeeeeeeee)

— Jonas`;

  const flipper = $('#flipper');
  const front = $('.face.front');
  const back = $('.face.back');
  const secret = $('#secret');
  const psst = $('.psst');
  const typed = $('.typed');
  const caret = $('.caret');
  const flipBackBtn = $('#flipBack');
  let typing = false, typedOnce = false;

  const typeReply = async () => {
    if (typing || typedOnce) return;
    typing = true;
    if (reduced) { typed.textContent = REPLY; }
    else {
      for (let i = 0; i < REPLY.length; i++) {
        typed.textContent += REPLY[i];
        const ch = REPLY[i];
        await wait(ch === '\n' ? 260 : /[.,;]/.test(ch) ? 220 : ch === 'e' && REPLY[i + 1] === 'e' ? 45 : 34 + Math.random() * 30);
      }
    }
    typing = false; typedOnce = true;
    caret.classList.add('done');
    flipBackBtn.classList.add('show');
  };

  const flip = (toBack) => {
    flipper.classList.toggle('flipped', toBack);
    setTimeout(() => {
      front.style.visibility = toBack ? 'hidden' : 'visible';
      back.style.visibility = toBack ? 'visible' : 'hidden';
    }, 500);
    if (toBack) setTimeout(typeReply, 1000);
  };
  secret.addEventListener('click', () => { psst.classList.remove('show'); flip(true); });
  flipBackBtn.addEventListener('click', () => flip(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && flipper.classList.contains('flipped')) flip(false); });

  // Pista discreta cuando ya leyó hasta el final
  new IntersectionObserver((entries, obs) => {
    if (entries.some((e) => e.isIntersecting)) {
      setTimeout(() => { psst.classList.add('show'); secret.classList.add('glow'); }, 1500);
      obs.disconnect();
    }
  }, { threshold: 0.5 }).observe($('#s2 .sign'));

  /* ---------- fotos de la carta original ---------- */
  const dlg = $('#orig');
  $('#verOriginal').addEventListener('click', () => dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''));
  $('#origClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  console.log('%c♥ Carta de Karla · 4 de diciembre de 2026', 'color:#e8415f;font-size:14px');
})();
