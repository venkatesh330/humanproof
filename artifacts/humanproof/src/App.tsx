import { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';
import HomePage from './pages/HomePage';
import ToolsPage from './pages/ToolsPage';
import ProductsPage from './pages/ProductsPage';
import PricingPage from './pages/PricingPage';
import { HumanProofProvider } from './context/HumanProofContext';
import ThreeBackground from './components/ThreeBackground';

type Page = 'home' | 'calculator' | 'products' | 'pricing';

function useScrollReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('vis');
          obs.unobserve(e.target);
        }
      }),
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    );
    const observe = () => {
      document.querySelectorAll('.reveal').forEach(el => {
        if (!el.classList.contains('vis')) obs.observe(el);
      });
    };
    observe();
    const mutObs = new MutationObserver(() => setTimeout(observe, 50));
    mutObs.observe(document.body, { childList: true, subtree: true });
    return () => { obs.disconnect(); mutObs.disconnect(); };
  }, []);
}

function useTilt() {
  useEffect(() => {
    const init = () => {
      document.querySelectorAll<HTMLElement>('.tilt').forEach(el => {
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          const rx = (e.clientY - cy) / r.height * 16;
          const ry = -(e.clientX - cx) / r.width * 16;
          el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
          el.style.boxShadow = `0 30px 60px rgba(0,0,0,0.4),${-ry}px ${-rx}px 30px rgba(0,245,255,0.12)`;
        });
        el.addEventListener('mouseleave', () => {
          el.style.transform = '';
          el.style.boxShadow = '';
        });
      });
    };
    init();
    const mutObs = new MutationObserver(init);
    mutObs.observe(document.body, { childList: true, subtree: true });
    return () => mutObs.disconnect();
  }, []);
}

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

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [subEmail, setSubEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [subMsgColor, setSubMsgColor] = useState('var(--emerald)');
  const [subMsgShow, setSubMsgShow] = useState(false);
  const wipeRef = useRef<HTMLDivElement>(null);

  useScrollReveal();
  useTilt();
  useScrollNav();
  useParallax();
  useRipple();

  const navigate = useCallback((page: string) => {
    if (page === currentPage) return;
    const wipe = wipeRef.current;
    if (!wipe) { setCurrentPage(page as Page); return; }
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
      <ThreeBackground />
      <div id="page-wipe" ref={wipeRef} />

      <nav className="navbar" id="navbar">
        <div className="nav-logo" onClick={() => navigate('home')}>
          Human<span>Proof</span>
        </div>
        <ul className={`nav-links${mobileOpen ? ' mobile-open' : ''}`}>
          {navLinks.map(n => (
            <li key={n.key}>
              <a
                className={currentPage === n.key ? 'active' : ''}
                onClick={() => navigate(n.key)}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <button className="nav-cta" onClick={() => navigate('calculator')}>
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

      <footer>
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>HumanProof</h3>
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
          <p>Built on data from McKinsey · Goldman Sachs · WEF · OECD · Stanford HAI · MIT · BCG · Anthropic</p>
        </div>
      </footer>
    </HumanProofProvider>
  );
}
