// NAV scroll + mobile menu
const header = document.getElementById('site-header');
const floatCta = document.getElementById('floatCta');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
  const nearBottom = window.innerHeight + window.scrollY > document.body.scrollHeight - 400;
  floatCta.classList.toggle('show', window.scrollY > 700 && !nearBottom);
});
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  burger.classList.toggle('active');
  burger.setAttribute('aria-expanded', navLinks.classList.contains('open'));
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  burger.classList.remove('active');
  burger.setAttribute('aria-expanded', 'false');
}));

// Active nav link on scroll
const navAnchors = Array.from(navLinks.querySelectorAll('a[href^="#"]'));
const navSections = navAnchors
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);
const navIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const link = navAnchors.find(a => a.getAttribute('href') === '#' + entry.target.id);
    if (!link) return;
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      link.classList.add('active');
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
navSections.forEach(sec => navIO.observe(sec));

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: .15 });
revealEls.forEach(el => io.observe(el));

// Type card bars trigger + count
const typeCards = document.querySelectorAll('.type-card');
const tio = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); tio.unobserve(e.target); } });
}, { threshold: .4 });
typeCards.forEach(c => tio.observe(c));

// Hero stat counters
const counters = document.querySelectorAll('.stat b');
const cio = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const isDecimal = target % 1 !== 0;
      let cur = 0;
      const step = target / 40;
      const tick = () => {
        cur += step;
        if (cur >= target) { el.textContent = (isDecimal ? target.toFixed(1) : Math.round(target)) + suffix; }
        else { el.textContent = (isDecimal ? cur.toFixed(1) : Math.round(cur)) + suffix; requestAnimationFrame(tick); }
      };
      tick();
      cio.unobserve(el);
    }
  });
}, { threshold: .5 });
counters.forEach(c => cio.observe(c));

// Accordion
document.querySelectorAll('.acc-item').forEach(item => {
  const trigger = item.querySelector('.acc-trigger');
  const body = item.querySelector('.acc-body');
  if (item.classList.contains('active')) { body.style.maxHeight = body.scrollHeight + 'px'; }
  trigger.addEventListener('click', () => {
    const isActive = item.classList.contains('active');
    document.querySelectorAll('.acc-item').forEach(i => {
      i.classList.remove('active');
      i.querySelector('.acc-body').style.maxHeight = null;
      i.querySelector('.acc-trigger').setAttribute('aria-expanded', 'false');
    });
    if (!isActive) {
      item.classList.add('active');
      body.style.maxHeight = body.scrollHeight + 'px';
      trigger.setAttribute('aria-expanded', 'true');
    }
  });
});

// Hero like interaction (double effect)
const likeCard = document.getElementById('likeCard');
const likeCount = document.getElementById('likeCount');
let liked = false, count = 1204;
function toggleLike() {
  liked = !liked;
  count = liked ? count + 1 : count - 1;
  likeCount.textContent = '💜 ' + count.toLocaleString('es-ES');
  likeCard.setAttribute('aria-pressed', String(liked));
  const heart = document.createElement('div');
  heart.className = 'heart-pop';
  heart.textContent = '💜';
  heart.style.left = '50%';
  heart.style.top = '40%';
  heart.style.transform = 'translate(-50%,-50%) scale(0.5)';
  heart.style.transition = 'all .7s ease-out';
  likeCard.appendChild(heart);
  requestAnimationFrame(() => {
    heart.style.opacity = '1';
    heart.style.transform = 'translate(-50%,-120%) scale(1.6)';
  });
  setTimeout(() => { heart.style.opacity = '0'; }, 400);
  setTimeout(() => heart.remove(), 800);
}
likeCard.addEventListener('click', toggleLike);
likeCard.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    toggleLike();
  }
});

// Gallery tile tilt on hover (subtle) + tap support for touch devices
document.querySelectorAll('.g-tile').forEach(tile => {
  tile.addEventListener('mousemove', (e) => {
    const r = tile.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    tile.style.transform = `scale(1.03) rotate(${x * 2}deg)`;
  });
  tile.addEventListener('mouseleave', () => tile.style.transform = '');
  tile.addEventListener('click', () => {
    const wasActive = tile.classList.contains('active');
    document.querySelectorAll('.g-tile.active').forEach(t => t.classList.remove('active'));
    if (!wasActive) tile.classList.add('active');
  });
});

/* -------- QUIZ LOGIC -------- */
const quizData = [
  {
    text: "Un domingo libre: ¿qué contenido grabas primero?",
    options: [
      { t: "Un video espontáneo de mi rutina real", p: "nano" },
      { t: "Un tutorial bien planeado sobre algo que domino", p: "micro" },
      { t: "Una producción con buena luz y edición pro", p: "macro" },
      { t: "Colaboro con otra marca o creador", p: "mega" },
    ]
  },
  {
    text: "¿Qué es lo que más valoras de tu comunidad?",
    options: [
      { t: "Que sienten que somos amigos cercanos", p: "nano" },
      { t: "Que confían en mis recomendaciones de publico", p: "micro" },
      { t: "Que soy referencia dentro de mi categoría", p: "macro" },
      { t: "Que mi alcance mueve conversación masiva", p: "mega" },
    ]
  },
  {
    text: "Una marca te escribe. ¿Qué esperas de la colaboración?",
    options: [
      { t: "Que sea un producto que ya amo usar", p: "nano" },
      { t: "Libertad creativa total sobre el contenido", p: "micro" },
      { t: "Un contrato claro con métricas y pago justo", p: "macro" },
      { t: "Una campaña grande con equipo de producción", p: "mega" },
    ]
  },
  {
    text: "¿Cómo defines el éxito de una publicación?",
    options: [
      { t: "Comentarios reales, no solo likes", p: "nano" },
      { t: "Que mi audiencia actúe (compre, guarde, comparta)", p: "micro" },
      { t: "Crecimiento constante de seguidores", p: "macro" },
      { t: "Alcance viral y cobertura de medios", p: "mega" },
    ]
  }
];

const results = {
  nano: { emoji: "🌱", title: "Eres un Nano-influencer", desc: "Tu fuerza es la cercanía. Tu comunidad, aunque pequeña, confía profundamente en ti. Las marcas te buscan por autenticidad, no por números." },
  micro: { emoji: "🎯", title: "Eres un Micro-influencer", desc: "Dominas un publico y tu audiencia te ve como un experto de confianza. Eres el punto dulce entre alcance y engagement real." },
  macro: { emoji: "📣", title: "Eres un Macro-influencer", desc: "Tienes alcance y presencia sólida. Sabes producir contenido de calidad y las marcas te ven como un canal serio de visibilidad." },
  mega: { emoji: "🚀", title: "Eres un Mega-influencer", desc: "Tu impacto es masivo. Cuando publicas, se genera conversación a gran escala. Las grandes marcas sueñan con tu alcance." },
};

let currentQ = 0;
let answers = [];

const quizStart = document.getElementById('quizStart');
const quizPlay = document.getElementById('quizPlay');
const quizResult = document.getElementById('quizResult');
const quizProgress = document.getElementById('quizProgress');
const qNum = document.getElementById('qNum');
const qText = document.getElementById('qText');
const qOptions = document.getElementById('qOptions');
const qBack = document.getElementById('qBack');

function buildProgress() {
  quizProgress.innerHTML = '';
  quizData.forEach((_, i) => {
    const bar = document.createElement('i');
    if (i < currentQ) bar.classList.add('done');
    if (i === currentQ) bar.classList.add('current');
    bar.innerHTML = '<b></b>';
    quizProgress.appendChild(bar);
  });
}

function renderQuestion() {
  buildProgress();
  qNum.textContent = currentQ + 1;
  const q = quizData[currentQ];
  qText.textContent = q.text;
  qOptions.innerHTML = '';
  q.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'q-opt';
    btn.textContent = opt.t;
    btn.addEventListener('click', () => {
      answers[currentQ] = opt.p;
      if (currentQ < quizData.length - 1) {
        currentQ++;
        renderQuestion();
      } else {
        showResult();
      }
    });
    qOptions.appendChild(btn);
  });
  qBack.classList.toggle('show', currentQ > 0);
}

qBack.addEventListener('click', () => {
  if (currentQ > 0) { currentQ--; renderQuestion(); }
});

document.getElementById('startQuiz').addEventListener('click', () => {
  quizStart.style.display = 'none';
  quizPlay.style.display = 'block';
  currentQ = 0; answers = [];
  renderQuestion();
});

function showResult() {
  const tally = {};
  answers.forEach(a => tally[a] = (tally[a] || 0) + 1);
  let winner = 'micro', max = -1;
  Object.keys(tally).forEach(k => { if (tally[k] > max) { max = tally[k]; winner = k; } });
  const r = results[winner];
  document.getElementById('resultEmoji').textContent = r.emoji;
  document.getElementById('resultTitle').textContent = r.title;
  document.getElementById('resultDesc').textContent = r.desc;
  quizPlay.style.display = 'none';
  quizResult.classList.add('show');
}

document.getElementById('retryQuiz').addEventListener('click', () => {
  quizResult.classList.remove('show');
  quizStart.style.display = 'block';
});
