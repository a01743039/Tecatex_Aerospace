/* TECATEX AEROSPACE · TECATEX LIGHT — interacciones */
(function () {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Campo de estrellas ---------- */
  const cv = document.getElementById('estrellas');
  const ctx = cv.getContext('2d');
  let W, H, estrellas = [], fugaz = null, scrollY = 0;
  function crear() {
    W = cv.width = innerWidth * devicePixelRatio;
    H = cv.height = innerHeight * devicePixelRatio;
    const n = Math.min(420, Math.floor((innerWidth * innerHeight) / 4200));
    estrellas = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.3 + 0.2) * devicePixelRatio,
      z: Math.random() * 0.8 + 0.2, f: Math.random() * Math.PI * 2
    }));
  }
  function dibujar(t) {
    ctx.clearRect(0, 0, W, H);
    for (const s of estrellas) {
      const y = (s.y - scrollY * s.z * 0.25 * devicePixelRatio) % H;
      const a = reducir ? 0.8 : 0.45 + 0.45 * Math.sin(t / 900 + s.f);
      ctx.globalAlpha = a * s.z;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(s.x, y < 0 ? y + H : y, s.r, 0, 6.283); ctx.fill();
    }
    if (!reducir) {
      if (!fugaz && Math.random() < 0.004) fugaz = { x: Math.random() * W, y: Math.random() * H * 0.4, l: 0 };
      if (fugaz) {
        fugaz.l += 18 * devicePixelRatio;
        const g = ctx.createLinearGradient(fugaz.x, fugaz.y, fugaz.x - 140, fugaz.y - 60);
        ctx.globalAlpha = Math.max(0, 1 - fugaz.l / 900);
        g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.5 * devicePixelRatio;
        ctx.beginPath(); ctx.moveTo(fugaz.x, fugaz.y); ctx.lineTo(fugaz.x - 140, fugaz.y - 60); ctx.stroke();
        fugaz.x += 14 * devicePixelRatio; fugaz.y += 6 * devicePixelRatio;
        if (fugaz.l > 900) fugaz = null;
      }
    }
    ctx.globalAlpha = 1;
    if (!reducir) requestAnimationFrame(dibujar);
  }
  crear(); requestAnimationFrame(dibujar);
  addEventListener('resize', () => { crear(); if (reducir) dibujar(0); });

  /* ---------- Navegación ---------- */
  const nav = document.querySelector('.nav');
  const links = [...document.querySelectorAll('.nav ul a')];
  const secciones = links.map(a => document.querySelector(a.getAttribute('href')));
  addEventListener('scroll', () => {
    scrollY = window.scrollY;
    nav.classList.toggle('solida', scrollY > 40);
    let actual = 0;
    secciones.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 140) actual = i; });
    links.forEach((a, i) => a.classList.toggle('activo', i === actual && scrollY > 300));
  }, { passive: true });
  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.querySelector('.nav ul');
  menuBtn.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    menuBtn.setAttribute('aria-expanded', abierto);
  });
  links.forEach(a => a.addEventListener('click', () => menu.classList.remove('abierto')));

  /* ---------- Reloj de misión (T+ desde el despegue GAMMA) ---------- */
  const despegue = Date.UTC(2026, 11, 4, 18, 6, 0); // 4 dic 2026 11:06 hora de Sinaloa (UTC-7)
  const reloj = document.getElementById('reloj');
  const dos = n => String(n).padStart(2, '0');
  function tic() {
    let s = Math.max(0, Math.floor((Date.now() - despegue) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    reloj.textContent = `T+ ${dos(d)}d ${dos(h)}:${dos(m)}:${dos(s)}`;
  }
  tic(); setInterval(tic, 1000);

  /* ---------- Revelado al hacer scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.rev, .empuje').forEach(el => io.observe(el));

  /* Barras de altitud */
  const medidor = document.querySelector('.medidor');
  if (medidor) {
    const max = 80;
    const ioB = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      medidor.querySelectorAll('.barra').forEach(b => b.style.height = (parseFloat(b.dataset.v) / max * 100) + '%');
      ioB.disconnect();
    }), { threshold: 0.3 });
    ioB.observe(medidor);
  }

  /* ---------- Pestañas ---------- */
  document.querySelectorAll('[role="tablist"]').forEach(lista => {
    const tabs = [...lista.querySelectorAll('[role="tab"]')];
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => {
        const sel = t === tab;
        t.setAttribute('aria-selected', sel);
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('activo', sel);
      });
    }));
  });

  /* ---------- Semblanzas del equipo ---------- */
  const bios = document.querySelectorAll('.bio');
  document.querySelectorAll('.miembro').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.bio;
    bios.forEach(b => b.classList.toggle('abierta', b.id === id && !b.classList.contains('abierta')));
    const abierta = document.getElementById(id);
    if (abierta.classList.contains('abierta')) abierta.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'nearest' });
  }));

  /* ---------- Lightbox ---------- */
  const lb = document.querySelector('.lightbox');
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('.figura img').forEach(img => img.addEventListener('click', () => {
    lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add('abierta');
  }));
  lb.addEventListener('click', () => lb.classList.remove('abierta'));
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('abierta'); });
})();
