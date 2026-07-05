/* ==========================================================================
   app.js — Global site behaviour, loaded on every page.
   Handles: navbar, mobile menu, theme toggle, toast notifications,
   loading spinner, scroll-reveal animation, FAQ accordion, testimonials,
   back-to-top button, and footer year.
   ========================================================================== */

/* ---------- Toast notifications ---------- */
const Toast = (() => {
  let wrap = document.querySelector('.toast-wrap');
  if(!wrap){
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const icons = { success: '&#10003;', error: '&#33;', info: '&#8505;' };

  function show(message, type = 'info', duration = 3800){
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${message}</span>`;
    wrap.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'toastIn .3s ease reverse';
      setTimeout(() => toast.remove(), 280);
    }, duration);
  }
  return { show };
})();
window.Toast = Toast;

/* ---------- Loading spinner ---------- */
const Spinner = (() => {
  let overlay = document.querySelector('.spinner-overlay');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.className = 'spinner-overlay';
    overlay.innerHTML = `<div class="spinner"></div><p>Loading&hellip;</p>`;
    document.body.appendChild(overlay);
  }
  return {
    show(){ overlay.classList.add('show'); },
    hide(){ overlay.classList.remove('show'); }
  };
})();
window.Spinner = Spinner;

/* ---------- Theme toggle (dark / light) ---------- */
(function initTheme(){
  const stored = localStorage.getItem('aurelia_theme');
  const initial = stored || 'light';
  document.documentElement.setAttribute('data-theme', initial);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-toggle]');
    if(!btn) return;
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('aurelia_theme', next);
    updateThemeIcons(next);
  });

  function updateThemeIcons(theme){
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.innerHTML = theme === 'dark' ? '&#9728;' : '&#9789;';
    });
  }
  document.addEventListener('DOMContentLoaded', () => updateThemeIcons(document.documentElement.getAttribute('data-theme')));
})();

/* ---------- Navbar scroll state + mobile menu ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.navbar');
  if(navbar){
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  const menuToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if(menuToggle && mobileMenu){
    menuToggle.addEventListener('click', () => mobileMenu.classList.add('open'));
    mobileMenu.querySelectorAll('a, .close-menu').forEach(el => {
      el.addEventListener('click', () => mobileMenu.classList.remove('open'));
    });
  }

  /* highlight active nav link */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path) a.classList.add('active');
  });

  /* footer year */
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- Scroll reveal via IntersectionObserver ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if('IntersectionObserver' in window && revealEls.length){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  }else{
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.querySelector('.back-to-top');
  if(backToTop){
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if(!q || !a) return;
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      item.closest('.faq-list')?.querySelectorAll('.faq-item.open').forEach(other => {
        if(other !== item){
          other.classList.remove('open');
          other.querySelector('.faq-a').style.maxHeight = null;
        }
      });
      item.classList.toggle('open', !isOpen);
      a.style.maxHeight = !isOpen ? a.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Testimonials slider ---------- */
  initTestimonials();

  /* ---------- Session-aware nav (login/logout button swap) ---------- */
  const session = JSON.parse(localStorage.getItem(window.DB_KEYS?.SESSION || 'aurelia_session') || 'null');
  document.querySelectorAll('[data-auth-slot]').forEach(slot => {
    if(session){
      slot.innerHTML = `<a href="account.html" class="btn btn-outline btn-sm" title="Signed in as ${session.name}">${session.name.split(' ')[0]}</a>`;
    }
  });
});

function initTestimonials(){
  const track = document.querySelector('.testimonial-track');
  const dotsWrap = document.querySelector('.slider-dots');
  if(!track) return;
  const slides = track.children.length;
  let index = 0;

  if(dotsWrap){
    dotsWrap.innerHTML = '';
    for(let i = 0; i < slides; i++){
      const dot = document.createElement('button');
      if(i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function goTo(i){
    index = (i + slides) % slides;
    track.style.transform = `translateX(-${index * 100}%)`;
    dotsWrap?.querySelectorAll('button').forEach((d, di) => d.classList.toggle('active', di === index));
  }

  let auto = setInterval(() => goTo(index + 1), 6000);
  track.closest('.testimonial-slider')?.addEventListener('mouseenter', () => clearInterval(auto));
  track.closest('.testimonial-slider')?.addEventListener('mouseleave', () => { auto = setInterval(() => goTo(index + 1), 6000); });
}

/* ---------- Generic modal helpers used across pages ---------- */
function openModal(id){ document.getElementById(id)?.classList.add('open'); }
function closeModal(id){ document.getElementById(id)?.classList.remove('open'); }
document.addEventListener('click', (e) => {
  if(e.target.matches('[data-close-modal]') || e.target.classList.contains('modal-overlay')){
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});
window.openModal = openModal;
window.closeModal = closeModal;
