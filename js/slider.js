/* ==========================================================================
   slider.js — Reusable image slider logic
   Used for: hero background slider (home page) and room image gallery
   (room-details page). Both are plain DOM + CSS transitions, no dependencies.
   ========================================================================== */

/* ---------- Hero background slider (auto-plays) ---------- */
function initHeroSlider(){
  const slides = document.querySelectorAll('.hero-slide');
  if(!slides.length) return;
  let i = 0;
  setInterval(() => {
    slides[i].classList.remove('active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('active');
  }, 5000);
}
document.addEventListener('DOMContentLoaded', initHeroSlider);

/**
 * Builds a controllable image gallery slider with prev/next + thumbnails.
 * @param {string} mainSelector - CSS selector for the <img> that shows the active photo
 * @param {string} thumbsSelector - CSS selector for the thumbnail row container
 * @param {string[]} images - array of image URLs
 */
function createImageGallery(mainSelector, thumbsSelector, images){
  const mainImg = document.querySelector(mainSelector);
  const thumbsWrap = document.querySelector(thumbsSelector);
  if(!mainImg || !images || !images.length) return null;

  let current = 0;

  function render(){
    mainImg.style.opacity = 0;
    setTimeout(() => {
      mainImg.src = images[current];
      mainImg.style.opacity = 1;
    }, 150);
    if(thumbsWrap){
      thumbsWrap.querySelectorAll('img').forEach((t, idx) => t.classList.toggle('active-thumb', idx === current));
    }
  }

  function goTo(idx){
    current = (idx + images.length) % images.length;
    render();
  }

  if(thumbsWrap){
    thumbsWrap.innerHTML = images.map((src, idx) =>
      `<img src="${src}" alt="Room photo ${idx + 1}" data-idx="${idx}" style="cursor:pointer;border:2px solid transparent;transition:border-color .3s;">`
    ).join('');
    thumbsWrap.querySelectorAll('img').forEach(t => {
      t.addEventListener('click', () => goTo(Number(t.dataset.idx)));
    });
  }

  mainImg.style.transition = 'opacity .3s ease';
  render();

  return {
    next: () => goTo(current + 1),
    prev: () => goTo(current - 1),
    goTo
  };
}

window.createImageGallery = createImageGallery;
