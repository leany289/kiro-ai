/* =============================================
   FARSHOP — PREMIUM APPS STORE
   JavaScript Interactivity
   ============================================= */

/* ---------- NAVBAR SCROLL ---------- */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

/* ---------- HAMBURGER MENU ---------- */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = hamburger.querySelectorAll('span');
  const isOpen = navLinks.classList.contains('open');
  spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
  spans[1].style.opacity   = isOpen ? '0' : '1';
  spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => {
      s.style.transform = '';
      s.style.opacity   = '1';
    });
  });
});

/* ---------- SMOOTH ACTIVE NAV LINK ---------- */
const sections  = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const activateNavLink = () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navAnchors.forEach(a => {
    a.style.color = '';
    if (a.getAttribute('href') === `#${current}`) {
      a.style.color = 'var(--primary-light)';
    }
  });
};
window.addEventListener('scroll', activateNavLink, { passive: true });

/* ---------- APP CATEGORY FILTER ---------- */
const catButtons = document.querySelectorAll('.cat-btn');
const appCards   = document.querySelectorAll('.app-card');

catButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active button
    catButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const cat = btn.dataset.cat;

    appCards.forEach(card => {
      if (cat === 'all' || card.dataset.cat === cat) {
        card.classList.remove('hidden');
        card.style.animation = 'popIn 0.4s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

/* ---------- ADD TO CART BUTTON ---------- */
const addButtons = document.querySelectorAll('.btn-add');

addButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('added')) return;

    const originalText = btn.textContent;
    btn.classList.add('added');
    btn.textContent = '✓ Ditambahkan';
    btn.style.transform = 'scale(0.95)';

    showToast('✅ Aplikasi berhasil ditambahkan ke keranjang!');

    setTimeout(() => {
      btn.textContent = originalText;
      btn.classList.remove('added');
      btn.style.transform = '';
    }, 2500);
  });
});

/* ---------- TOAST NOTIFICATION ---------- */
function showToast(message) {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 32px;
    right: 32px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff;
    padding: 14px 24px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    box-shadow: 0 8px 32px rgba(99,102,241,0.4);
    z-index: 9999;
    transform: translateY(80px);
    opacity: 0;
    transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
    max-width: 320px;
    cursor: pointer;
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity   = '1';
  });

  const dismiss = () => {
    toast.style.transform = 'translateY(80px)';
    toast.style.opacity   = '0';
    setTimeout(() => toast.remove(), 350);
  };

  toast.addEventListener('click', dismiss);
  setTimeout(dismiss, 3000);
}

/* ---------- SCROLL REVEAL (fade-up) ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Attach fade-up to all key elements
const revealSelectors = [
  '.feature-card',
  '.app-card',
  '.pricing-card',
  '.testi-card',
  '.section-header',
  '.hero-badge',
  '.hero-title',
  '.hero-desc',
  '.hero-actions',
  '.hero-stats',
  '.cta-content',
];

revealSelectors.forEach(sel => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('fade-up');
    el.style.transitionDelay = `${i * 0.07}s`;
    revealObserver.observe(el);
  });
});

/* ---------- ANIMATED COUNTER ---------- */
const counters = document.querySelectorAll('.stat-number');

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    countObserver.unobserve(entry.target);

    const el       = entry.target;
    const raw      = el.textContent.trim();           // e.g. "500+" / "50K+" / "4.9★"
    const suffix   = raw.match(/[^\d.]+$/)?.[0] || ''; // "+", "K+", "★"
    const numStr   = raw.replace(/[^\d.]/g, '');
    const target   = parseFloat(numStr);
    const isFloat  = numStr.includes('.');
    const duration = 1600;
    const steps    = 60;
    let current    = 0;
    const increment = target / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;
    }, duration / steps);
  });
}, { threshold: 0.6 });

counters.forEach(c => countObserver.observe(c));

/* ---------- PRICING TOGGLE (Annual/Monthly) ---------- */
// Inject toggle switch above pricing grid
const pricingSection = document.getElementById('pricing');
const pricingHeader  = pricingSection?.querySelector('.section-header');

if (pricingHeader) {
  const toggle = document.createElement('div');
  toggle.innerHTML = `
    <div class="billing-toggle">
      <span class="billing-label active" id="lblMonthly">Bulanan</span>
      <label class="toggle-switch">
        <input type="checkbox" id="billingSwitch"/>
        <span class="toggle-track"></span>
      </label>
      <span class="billing-label" id="lblAnnual">Tahunan <span class="save-badge">Hemat 30%</span></span>
    </div>
  `;

  // Toggle styles injected inline
  const style = document.createElement('style');
  style.textContent = `
    .billing-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-top: 24px;
    }
    .billing-label {
      font-size: 15px;
      font-weight: 500;
      color: var(--text-dim);
      transition: color .3s;
      cursor: pointer;
    }
    .billing-label.active { color: var(--text); font-weight: 600; }
    .save-badge {
      background: linear-gradient(135deg,#10b981,#059669);
      color:#fff;
      font-size:11px;
      font-weight:700;
      padding: 2px 8px;
      border-radius: 100px;
      margin-left: 4px;
    }
    .toggle-switch { position: relative; width: 48px; height: 26px; cursor: pointer; }
    .toggle-switch input { opacity: 0; width: 0; height: 0; }
    .toggle-track {
      position: absolute;
      inset: 0;
      background: var(--bg-card2);
      border: 1px solid var(--border);
      border-radius: 100px;
      transition: .3s;
    }
    .toggle-track::before {
      content: '';
      position: absolute;
      width: 18px; height: 18px;
      left: 4px; top: 50%;
      transform: translateY(-50%);
      background: var(--text-dim);
      border-radius: 50%;
      transition: .3s;
    }
    .toggle-switch input:checked + .toggle-track { background: var(--primary); border-color: var(--primary); }
    .toggle-switch input:checked + .toggle-track::before {
      transform: translateX(22px) translateY(-50%);
      background: #fff;
    }
  `;
  document.head.appendChild(style);
  pricingHeader.appendChild(toggle);

  // Pricing data: [monthly, annual]
  const prices = {
    'Starter':  [0,       0],
    'Pro':      [99000,   69000],
    'Ultimate': [199000,  139000],
  };

  const billingSwitch = document.getElementById('billingSwitch');
  const lblMonthly    = document.getElementById('lblMonthly');
  const lblAnnual     = document.getElementById('lblAnnual');
  const priceAmounts  = document.querySelectorAll('.price-amount');
  const planNames     = document.querySelectorAll('.plan-name');

  billingSwitch?.addEventListener('change', () => {
    const isAnnual = billingSwitch.checked;
    lblMonthly.classList.toggle('active', !isAnnual);
    lblAnnual.classList.toggle('active', isAnnual);

    planNames.forEach((nameEl, i) => {
      const name  = nameEl.textContent.trim();
      const data  = prices[name];
      if (!data) return;
      const value = isAnnual ? data[1] : data[0];
      const amountEl = priceAmounts[i];
      if (!amountEl) return;

      // Animate number change
      amountEl.style.transform = 'scale(0.8)';
      amountEl.style.opacity   = '0';
      setTimeout(() => {
        amountEl.textContent     = value.toLocaleString('id-ID');
        amountEl.style.transform = 'scale(1)';
        amountEl.style.opacity   = '1';
      }, 200);
    });
  });
}

/* ---------- PARALLAX BLOBS ---------- */
let ticking = false;
window.addEventListener('mousemove', e => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const x = (e.clientX / window.innerWidth  - 0.5) * 30;
    const y = (e.clientY / window.innerHeight - 0.5) * 30;
    document.querySelector('.blob-1')?.style.setProperty('transform', `translate(${x}px, ${y}px)`);
    document.querySelector('.blob-2')?.style.setProperty('transform', `translate(${-x * 0.7}px, ${-y * 0.7}px)`);
    ticking = false;
  });
});

/* ---------- CTA BUTTON RIPPLE ---------- */
document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const rect   = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size   = Math.max(rect.width, rect.height) * 2;
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      width: ${size}px; height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top  - size / 2}px;
      transform: scale(0);
      animation: ripple 0.55s ease-out forwards;
      pointer-events: none;
    `;
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

// Ripple keyframe
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `@keyframes ripple { to { transform: scale(1); opacity: 0; } }`;
document.head.appendChild(rippleStyle);

/* ---------- INIT ---------- */
console.log('%c✦ FarShop Premium Apps Store ✦', 'color:#818cf8;font-size:16px;font-weight:bold;');
console.log('%cWelcome! Built with ❤️ by FarShop Team', 'color:#94a3b8;font-size:12px;');
