import { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';
import HomePage from './pages/HomePage';
import ToolsPage from './pages/ToolsPage';
import ProductsPage from './pages/ProductsPage';
import PricingPage from './pages/PricingPage';
import { HumanProofProvider } from './context/HumanProofContext';
import ThreeBackground from './components/ThreeBackground';

type Page = 'home' | 'calculator' | 'products' | 'pricing';

/* ── Scroll Reveal: spring-physics variant with stagger + all reveal classes ── */
function useScrollReveal() {
  useEffect(() => {
    const SELECTOR = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-flip';
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const parent = el.parentElement;
        if (parent) {
          const siblings = Array.from(
            parent.querySelectorAll<HTMLElement>('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-flip')
          );
          const idx = siblings.indexOf(el);
          if (idx > 0) el.style.transitionDelay = `${idx * 80}ms`;
        }
        el.classList.add('vis');
        obs.unobserve(el);
      }),
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    );
    const observe = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach(el => {
        if (!el.classList.contains('vis')) obs.observe(el);
      });
    };
    observe();
    const mutObs = new MutationObserver(() => setTimeout(observe, 50));
    mutObs.observe(document.body, { childList: true, subtree: true });
    return () => { obs.disconnect(); mutObs.disconnect(); };
  }, []);
}

/* ── 3D Tilt: uses CSS vars so magnetic can compose without conflict ── */
function useTilt() {
  useEffect(() => {
    const init = () => {
      document.querySelectorAll<HTMLElement>('.tilt').forEach(el => {
        if ((el as HTMLElement & { _tiltBound?: boolean })._tiltBound) return;
        (el as HTMLElement & { _tiltBound?: boolean })._tiltBound = true;

        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const rx = (e.clientY - cy) / r.height * 12;
          const ry = -(e.clientX - cx) / r.width * 12;
          const tx = ((e.clientX - r.left) / r.width) * 100;
          const ty = ((e.clientY - r.top) / r.height) * 100;
          // Set CSS vars — transform composed in CSS to avoid overwrite conflict
          el.style.setProperty('--tilt-rx', `${rx}deg`);
          el.style.setProperty('--tilt-ry', `${ry}deg`);
          el.style.setProperty('--tilt-z', '20px');
          el.style.setProperty('--tx', `${tx}`);
          el.style.setProperty('--ty', `${ty}`);
          el.style.boxShadow = `
            0 30px 80px rgba(0,0,0,0.5),
            ${-ry * 0.7}px ${-rx * 0.7}px 40px rgba(0,245,255,0.1),
            inset 0 1px 0 rgba(0,245,255,0.08)
          `;
        });
        el.addEventListener('mouseleave', () => {
          el.style.setProperty('--tilt-rx', '0deg');
          el.style.setProperty('--tilt-ry', '0deg');
          el.style.setProperty('--tilt-z', '0px');
          el.style.boxShadow = '';
          el.style.removeProperty('--tx');
          el.style.removeProperty('--ty');
        });
      });
    };
    init();
    const mutObs = new MutationObserver(init);
    mutObs.observe(document.body, { childList: true, subtree: true });
    return () => mutObs.disconnect();
  }, []);
}

/* ── Scroll Nav ── */
function useScrollNav() {
  useEffect(() => {
    const handler = () => {
      const nav = document.getElementById('navbar');
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);
}

/* ── Parallax ── */
function useParallax() {
  useEffect(() => {
    const handler = () => {
      const sy = window.scrollY;
      const hg = document.querySelector<HTMLElement>('.hero-geo');
      if (hg) hg.style.transform = `translateY(${sy * 0.3}px)`;
      document.querySelectorAll<HTMLElement>('.orb').forEach((o, i) => {
        o.style.transform = `translateY(${sy * (i % 2 === 0 ? 0.15 : -0.1)}px)`;
      });
    };
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);
}

/* ── Ripple ── */
function useRipple() {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const btn = (e.target as Element).closest<HTMLElement>('.btn-primary,.btn-teal,.calc-btn');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const rp = document.createElement('span');
      Object.assign(rp.style, {
        position: 'absolute', borderRadius: '50%', width: '6px', height: '6px',
        background: 'rgba(255,255,255,0.35)',
        left: (e.clientX - r.left - 3) + 'px', top: (e.clientY - r.top - 3) + 'px',
        transform: 'scale(0)', animation: 'rpOut .6s ease forwards', pointerEvents: 'none',
      });
      btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(rp);
      setTimeout(() => rp.remove(), 700);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);
}

/* ── 3-Layer Custom Cursor ── */
function useCursor() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const dot = document.getElementById('cursor-dot') as HTMLElement | null;
    const ring = document.getElementById('cursor-ring') as HTMLElement | null;
    const aura = document.getElementById('cursor-aura') as HTMLElement | null;
    if (!dot || !ring || !aura) return;

    let mx = -100, my = -100;
    let ringX = -100, ringY = -100;
    let auraX = -100, auraY = -100;
    let rafId: number;

    // Hide off-screen until first mouse move
    dot.style.left = '-100px'; dot.style.top = '-100px';
    ring.style.left = '-100px'; ring.style.top = '-100px';
    aura.style.left = '-100px'; aura.style.top = '-100px';

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    };

    const tick = () => {
      ringX += (mx - ringX) * 0.18;
      ringY += (my - ringY) * 0.18;
      auraX += (mx - auraX) * 0.10;
      auraY += (my - auraY) * 0.10;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      aura.style.left = auraX + 'px';
      aura.style.top = auraY + 'px';
      rafId = requestAnimationFrame(tick);
    };
    tick();

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element;
      ring.className = '';
      dot.className = '';
      if (target.closest('button, .btn-primary, .btn-teal, .calc-btn, .nav-cta, .pricing-btn, .footer-email-btn')) {
        dot.className = 'hidden';
        ring.className = 'hidden';
      } else if (target.closest('.result-score, .hero-stat-num, .stat-num, .score-num, [data-risk-score]')) {
        ring.className = 'on-score';
      } else if (target.closest('.card, .glass-card, .tilt, .pricing-card, .resource-card, .calc-card')) {
        ring.className = 'on-card';
      } else if (target.closest('a, [role="button"], [role="tab"]')) {
        ring.className = 'on-link';
      }
    };

    const onClick = (e: MouseEvent) => {
      const burst = document.createElement('div');
      Object.assign(burst.style, {
        position: 'fixed', left: e.clientX + 'px', top: e.clientY + 'px',
        zIndex: '10001', pointerEvents: 'none',
      });
      const colors = ['#00F5FF', '#7C3AFF', '#00FF9F', '#FF2D55'];
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const dist = 18 + Math.random() * 14;
        const p = document.createElement('div');
        p.className = 'cursor-burst-particle';
        p.style.background = colors[i % colors.length];
        p.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
        p.style.setProperty('--by', `${Math.sin(angle) * dist}px`);
        burst.appendChild(p);
      }
      document.body.appendChild(burst);
      setTimeout(() => burst.remove(), 500);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('click', onClick);
      cancelAnimationFrame(rafId);
    };
  }, []);
}

/* ── Magnetic Spring-Pull — targets all primary buttons + .magnetic ── */
const MAGNETIC_SELECTOR = '.magnetic, .btn-primary, .btn-teal, .calc-btn, .nav-cta, .pricing-btn, .footer-email-btn, .card, .glass-card, .pricing-card, .resource-card';

function useMagnetic() {
  useEffect(() => {
    let mx = -9999, my = -9999;
    let rafId = 0;
    // Cache element list — refresh every 2s to handle route changes
    let elements: HTMLElement[] = [];
    let cacheTs = 0;

    const getElements = () => {
      const now = Date.now();
      if (now - cacheTs > 2000) {
        elements = Array.from(document.querySelectorAll<HTMLElement>(MAGNETIC_SELECTOR));
        cacheTs = now;
      }
      return elements;
    };

    const resetAll = () => {
      getElements().forEach(el => {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
      });
    };

    const flush = () => {
      rafId = 0;
      getElements().forEach(el => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = mx - cx;
        const dy = my - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          const force = (1 - dist / 80) * 0.32;
          el.style.setProperty('--mag-x', `${dx * force}px`);
          el.style.setProperty('--mag-y', `${dy * force}px`);
        } else {
          el.style.setProperty('--mag-x', '0px');
          el.style.setProperty('--mag-y', '0px');
        }
      });
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(flush);
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', resetAll);
    window.addEventListener('blur', resetAll);
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', resetAll);
      window.removeEventListener('blur', resetAll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}

/* ── Glass Card Refraction (per-card mouse position CSS vars, RAF-batched) ── */
function useGlassRefraction() {
  useEffect(() => {
    let mx = 0, my = 0, rafId = 0;

    const flush = () => {
      rafId = 0;
      document.querySelectorAll<HTMLElement>('.glass-card').forEach(el => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${mx - r.left}px`);
        el.style.setProperty('--my', `${my - r.top}px`);
      });
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(flush);
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      document.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}

/* ── Scroll Velocity → ThreeBackground chroma (ticker handles its own speed) ── */
function useScrollVelocity() {
  useEffect(() => {
    let lastY = 0;
    const onScroll = () => {
      const vel = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      // Expose for ThreeBackground's chromatic aberration uniform
      // Ticker reads this itself via its own scroll listener
      (window as Window & { __scrollVelocity?: number }).__scrollVelocity = vel;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}

/* ── Page-wipe particle burst (200 particles, ~400ms) ── */
function fireWipeBurst() {
  const canvas = document.createElement('canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', zIndex: '10000',
    pointerEvents: 'none', display: 'block',
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }

  const cx = canvas.width / 2, cy = canvas.height / 2;
  const colors = ['#00F5FF', '#7C3AFF', '#00FF9F', '#FF2D55'];
  const particles = Array.from({ length: 200 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 12;
    return {
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.025 + Math.random() * 0.035,
      size: 2 + Math.random() * 3,
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  });

  const start = performance.now();
  const maxDuration = 500;
  function render(now: number) {
    if (now - start > maxDuration) { canvas.remove(); return; }
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.93; p.vy *= 0.93;
      p.life -= p.decay;
      if (p.life > 0) {
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, Math.max(p.size * p.life, 0.1), 0, Math.PI * 2);
        ctx!.fillStyle = p.color;
        ctx!.globalAlpha = p.life;
        ctx!.fill();
      }
    });
    ctx!.globalAlpha = 1;
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

const ANIM_MODE_KEY = 'hp_animation_mode';

function loadAnimMode(): boolean {
  try { return localStorage.getItem(ANIM_MODE_KEY) === 'true'; } catch { return false; }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [subEmail, setSubEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subMsgColor, setSubMsgColor] = useState('var(--emerald)');
  const [subMsgShow, setSubMsgShow] = useState(false);
  const [animationMode, setAnimationMode] = useState<boolean>(loadAnimMode);
  const wipeRef = useRef<HTMLDivElement>(null);

  const toggleAnimationMode = useCallback(() => {
    setAnimationMode(prev => {
      const next = !prev;
      try { localStorage.setItem(ANIM_MODE_KEY, String(next)); } catch {}
      return next;
    });
  }, []);

  useScrollReveal();
  useTilt();
  useScrollNav();
  useParallax();
  useRipple();
  useCursor();
  useMagnetic();
  useGlassRefraction();
  useScrollVelocity();

  const navigate = useCallback((page: string) => {
    if (page === currentPage) return;
    const wipe = wipeRef.current;
    if (!wipe) { setCurrentPage(page as Page); return; }
    fireWipeBurst();
    wipe.className = 'in';
    setTimeout(() => {
      setCurrentPage(page as Page);
      window.scrollTo({ top: 0, behavior: 'instant' });
      wipe.className = 'out';
      setTimeout(() => { wipe.className = ''; }, 550);
    }, 350);
    setMobileOpen(false);
  }, [currentPage]);

  const handleSubscribe = () => {
    if (!subEmail || !subEmail.includes('@')) {
      setSubMsg('⚠ Please enter a valid email.');
      setSubMsgColor('var(--red)');
      setSubMsgShow(true);
      setTimeout(() => setSubMsgShow(false), 3000);
      return;
    }
    setSubEmail('');
    setSubMsg('✓ Added to waitlist — newsletter launching soon!');
    setSubMsgColor('var(--emerald)');
    setSubMsgShow(true);
    setTimeout(() => setSubMsgShow(false), 5000);
  };

  const navLinks: { key: Page; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'calculator', label: 'Calculator' },
    { key: 'products', label: 'Resources' },
    { key: 'pricing', label: 'Pricing' },
  ];

  return (
    <HumanProofProvider>
      {/* 3-layer cursor */}
      <div id="cursor-aura" />
      <div id="cursor-ring" />
      <div id="cursor-dot" />

      {animationMode && <ThreeBackground />}
      <div id="page-wipe" ref={wipeRef} />

      <nav className={`navbar${animationMode ? ' anim-mode' : ''}`} id="navbar">
        <div className="nav-logo" onClick={() => navigate('home')}>
          Human<span>Proof</span>
        </div>
        <ul className={`nav-links${mobileOpen ? ' mobile-open' : ''}`}>
          {navLinks.map(n => (
            <li key={n.key} className={currentPage === n.key ? 'nav-item-active' : ''}>
              <a
                className={`magnetic ${currentPage === n.key ? 'active' : ''}`}
                onClick={() => navigate(n.key)}
              >
                {n.label}
                {currentPage === n.key && <span className="nav-active-pill" />}
              </a>
            </li>
          ))}
        </ul>
        <button
          className={`anim-toggle magnetic${animationMode ? ' anim-toggle--on' : ''}`}
          onClick={toggleAnimationMode}
          aria-label={animationMode ? 'Disable visual mode' : 'Enable visual mode'}
          title={animationMode ? 'Visual Mode: On' : 'Visual Mode: Off'}
        >
          <span className="anim-toggle-icon">{animationMode ? '✦' : '✧'}</span>
          <span className="anim-toggle-label">{animationMode ? 'Night View' : 'Night View'}</span>
        </button>
        <button className="nav-cta holo-badge magnetic" onClick={() => navigate('calculator')}>
          Check My Risk
        </button>
        <div className="nav-hamburger" onClick={() => setMobileOpen(o => !o)}>
          <span /><span /><span />
        </div>
      </nav>

      <main>
        <div className={`page${currentPage === 'home' ? ' active' : ''}`}>
          <HomePage onNavigate={navigate} />
        </div>
        <div className={`page${currentPage === 'calculator' ? ' active' : ''}`}>
          <ToolsPage />
        </div>
        <div className={`page${currentPage === 'products' ? ' active' : ''}`}>
          <ProductsPage onNavigate={navigate} />
        </div>
        <div className={`page${currentPage === 'pricing' ? ' active' : ''}`}>
          <PricingPage onNavigate={navigate} />
        </div>
      </main>

      <footer className="footer-glass">
        <div className="footer-gradient-sep" />
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">Human<span>Proof</span></div>
            <p>The most rigorous AI displacement intelligence platform. Built on 2026 research data. Updated quarterly. Free calculator, always.</p>
            <div className="footer-email-wrap">
              <input
                className="footer-email"
                id="footerEmail"
                type="email"
                placeholder="your@email.com"
                value={subEmail}
                onChange={e => setSubEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubscribe()}
              />
              <button className="footer-email-btn" onClick={handleSubscribe}>Subscribe</button>
            </div>
            <div className={`sub-msg${subMsgShow ? ' show' : ''}`} style={{ color: subMsgColor }}>{subMsg}</div>
            <div className="footer-social">
              <a className="footer-social-link magnetic" href="#" aria-label="Twitter/X">𝕏</a>
              <a className="footer-social-link magnetic" href="#" aria-label="LinkedIn">in</a>
              <a className="footer-social-link magnetic" href="#" aria-label="GitHub">⌥</a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Product</h4>
            <ul>
              <li><a onClick={() => navigate('calculator')}>AI Risk Calculator</a></li>
              <li><a onClick={() => navigate('products')}>Resources</a></li>
              <li><a onClick={() => navigate('pricing')}>Pricing</a></li>
              <li><a>API Access</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Research</h4>
            <ul>
              <li><a>Q1 2026 Report</a></li>
              <li><a>Methodology</a></li>
              <li><a>Data Sources</a></li>
              <li><a>Changelog</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><a>About</a></li>
              <li><a>Blog</a></li>
              <li><a>Contact</a></li>
              <li><a>Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 HumanProof. All rights reserved. Not financial or career advice.</p>
          <p className="footer-sources">Built on data from McKinsey · Goldman Sachs · WEF · OECD · Stanford HAI · MIT · BCG · Anthropic</p>
        </div>
      </footer>
    </HumanProofProvider>
  );
}
