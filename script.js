gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  initNavScroll();
  initHeroReveal();
  initScrollReveals();
  initRandomizer();
  initCursorGlow();
  initAnimatedFavicon();
});

/* --------------------------------------------------------------------------
   Animated favicon: redraws the "З" mark on a canvas, cycling through the
   marketing metrics from the hero quote, and swaps the <link rel="icon">
   href each frame. Static favicon files stay in place as the no-JS fallback.
   -------------------------------------------------------------------------- */
function initAnimatedFavicon() {
  const svgLink = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  if (svgLink) svgLink.remove();

  let favLink = document.querySelector('link[rel="icon"][type="image/png"]');
  if (!favLink) {
    favLink = document.createElement('link');
    favLink.rel = 'icon';
    favLink.type = 'image/png';
    document.head.appendChild(favLink);
  }

  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const frames = ['З', 'CPC', 'CPA', 'CPL', 'CAC', 'ROI'];
  let i = 0;

  function drawFrame(label) {
    ctx.clearRect(0, 0, 64, 64);

    const r = 14;
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(64, 0, 64, 64, r);
    ctx.arcTo(64, 64, 0, 64, r);
    ctx.arcTo(0, 64, 0, 0, r);
    ctx.arcTo(0, 0, 64, 0, r);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = label.length > 1 ? '800 20px Arial, sans-serif' : '800 40px Arial, sans-serif';
    ctx.fillText(label, 32, 34);

    favLink.href = canvas.toDataURL('image/png');
  }

  drawFrame(frames[0]);

  let timer = null;
  function start() {
    if (timer) return;
    timer = setInterval(() => {
      i = (i + 1) % frames.length;
      drawFrame(frames[i]);
    }, 1400);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  start();
}

/* --------------------------------------------------------------------------
   Soft green glow that trails the cursor, with a gentle bloom when hovering
   interactive elements. Skipped on touch devices and reduced-motion setups.
   -------------------------------------------------------------------------- */
function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduceMotion) return;

  const moveX = gsap.quickTo(glow, 'x', { duration: 0.55, ease: 'power3' });
  const moveY = gsap.quickTo(glow, 'y', { duration: 0.55, ease: 'power3' });

  window.addEventListener('mousemove', (e) => {
    glow.classList.add('active');
    moveX(e.clientX);
    moveY(e.clientY);
  });

  document.addEventListener('mouseleave', () => glow.classList.remove('active'));

  const boostSelector = 'a, button, .skill-tag';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(boostSelector)) {
      gsap.to(glow, { scale: 1.55, duration: 0.5, ease: 'power3.out' });
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(boostSelector)) {
      gsap.to(glow, { scale: 1, duration: 0.5, ease: 'power3.out' });
    }
  });
}

/* --------------------------------------------------------------------------
   Sticky nav gains a glass background once the hero scrolls past
   -------------------------------------------------------------------------- */
function initNavScroll() {
  const nav = document.getElementById('mainNav');
  ScrollTrigger.create({
    start: 'top -80',
    onUpdate: (self) => {
      nav.classList.toggle('scrolled', self.scroll() > 80);
    },
  });
}

/* --------------------------------------------------------------------------
   Hero: split the philosophy quote into words and reveal them in sequence,
   then pop in the eyebrow / title / CTA row and the floating stat chips
   -------------------------------------------------------------------------- */
function initHeroReveal() {
  const quoteEl = document.getElementById('heroQuote');
  const rawText = quoteEl.textContent.trim();

  quoteEl.innerHTML = rawText
    .split(' ')
    .map((word) => {
      const isMetric = /^(CR|CPA|CPL|CAC|ROI|ДРР)[,.]?$/.test(word);
      return `<span class="word${isMetric ? ' cr' : ''}">${word}</span>`;
    })
    .join(' ');

  const words = quoteEl.querySelectorAll('.word');
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.to('[data-reveal]', {
    opacity: 1,
    y: 0,
    duration: 0.7,
    stagger: 0.12,
  })
    .to(
      words,
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.035,
      },
      '-=0.3'
    )
    .fromTo(
      '.hero-frame',
      { opacity: 0, scale: 0.94, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: 'power4.out' },
      '-=0.9'
    )
    .to(
      '.stat-chip',
      {
        opacity: 1,
        duration: 0.5,
        stagger: 0.15,
        ease: 'back.out(2)',
      },
      '-=0.4'
    );

  gsap.set('[data-reveal]', { opacity: 0, y: 24 });
}

/* --------------------------------------------------------------------------
   Generic scroll-triggered reveal for bento cells, facts, project cards
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  const groups = [
    { selector: '.bento-grid .bento-cell', stagger: 0.12 },
    { selector: '.project-card', stagger: 0.08 },
    { selector: '.randomizer-box', stagger: 0 },
  ];

  groups.forEach(({ selector, stagger }) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.classList.add('reveal-up');
    });

    ScrollTrigger.batch(selector, {
      start: 'top 88%',
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger,
        }),
      once: true,
    });
  });
}

/* --------------------------------------------------------------------------
   "Рыбалка × Маркетинг" randomizer — GSAP crossfade between analogies
   -------------------------------------------------------------------------- */
function initRandomizer() {
  const facts = [
    {
      headline: 'Поиск ЦА = поиск стоянки хищника.',
      fishing: 'Изучаю реку — глубину, коряги, где стоит рыба.',
      marketing: 'Изучаю аудиторию — где она «стоит» и что её держит.',
    },
    {
      headline: 'Оффер = наживка.',
      fishing: 'На кусок батона судака не поймать.',
      marketing: 'Не бьёшь в боль клиента — он проплывёт мимо.',
    },
    {
      headline: 'Размер крючка = точность оффера.',
      fishing: 'Мелкий крючок — мелкая рыба, много и не той. Крупный — отсекаешь лишнее и ловишь целевого.',
      marketing: 'В маркетинге то же самое: слишком широкий оффер ловит всех, кроме тех, кто реально нужен.',
    },
    {
      headline: 'Лид-магнит = прикормка.',
      fishing: 'Никто не подплывёт просто так.',
      marketing: 'Дай бесплатное и ценное — аудитория сама зайдёт в воронку.',
    },
    {
      headline: 'УТП = снасть под конкретную рыбу.',
      fishing: 'Слабая леска на карпа — упущенный трофей.',
      marketing: 'Слабое УТП на серьёзного клиента — сорвётся и уплывёт к конкуренту.',
    },
    {
      headline: 'Крупная рыба = долгая сделка.',
      fishing: 'Трофейный экземпляр не берут за пять минут — ждёшь, тратишь больше наживки и времени.',
      marketing: 'Крупный чек работает так же: цикл сделки длиннее, но улов того стоит.',
    },
    {
      headline: 'Запутанная снасть = непонятный лендинг.',
      fishing: 'В воде спутанная леска выглядит как сеть — рыба чувствует опасность и уходит.',
      marketing: 'Непонятная посадочная страница отпугивает клиента так же.',
    },
  ];

  const textEl = document.getElementById('randomFact');
  const counterEl = document.getElementById('factCounter');
  const btn = document.getElementById('rollBtn');

  let currentIndex = 0;
  let animating = false;

  const setCounter = (i) => {
    counterEl.textContent = `${String(i + 1).padStart(2, '0')} / ${String(facts.length).padStart(2, '0')}`;
  };

  const renderFact = (i) => {
    const f = facts[i];
    textEl.innerHTML = `
      <p class="fact-headline">${f.headline}</p>
      <div class="fact-row fact-fishing">
        <span class="fact-label">Рыбалка</span>
        <p>${f.fishing}</p>
      </div>
      <div class="fact-row fact-marketing">
        <span class="fact-label">Маркетинг</span>
        <p>${f.marketing}</p>
      </div>
    `;
  };

  btn.addEventListener('click', () => {
    if (animating) return;
    animating = true;

    let nextIndex = currentIndex;
    while (nextIndex === currentIndex && facts.length > 1) {
      nextIndex = Math.floor(Math.random() * facts.length);
    }
    currentIndex = nextIndex;

    gsap.timeline({
      onComplete: () => {
        animating = false;
      },
    })
      .to(textEl, { opacity: 0, y: -12, duration: 0.28, ease: 'power2.in' })
      .call(() => {
        renderFact(currentIndex);
        setCounter(currentIndex);
      })
      .fromTo(
        textEl,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      )
      .fromTo(
        btn,
        { scale: 1 },
        { scale: 1.06, duration: 0.15, yoyo: true, repeat: 1, ease: 'power1.inOut' },
        '<'
      );
  });
}
