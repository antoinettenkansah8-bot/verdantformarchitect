document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  const navLinks = document.querySelectorAll('.nav-links a');

  menuBtn && menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  navLinks.forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  const reveals = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('show'); o.unobserve(e.target); }
    });
  }, {threshold: 0.15});
  reveals.forEach(r => obs.observe(r));

  const hero = document.getElementById('hero');
  const layer = hero && hero.querySelector('.hero-layer');
  if (hero && layer) {
    hero.addEventListener('mousemove', (ev) => {
      const rect = hero.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width - 0.5;
      const y = (ev.clientY - rect.top) / rect.height - 0.5;
      layer.style.transform = `translate(${x * 12}px, ${y * 8}px)`;
    });
    hero.addEventListener('mouseleave', () => layer.style.transform = '');
  }

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left - r.width/2) / r.width;
      const py = (e.clientY - r.top - r.height/2) / r.height;
      card.style.transform = `translateY(-6px) rotateX(${py * 3}deg) rotateY(${px * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });

  // COUNTERS (story stats)
  const statEls = document.querySelectorAll('.stat-value');
  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target') || '0', 10);
      let start = 0;
      const duration = 1200;
      const startTime = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        el.textContent = Math.floor(t * target);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, {threshold:0.4});
  statEls.forEach(s => counterObserver.observe(s));

  // TEAM MODAL
  const modal = document.getElementById('team-modal');
  const modalInner = modal && modal.querySelector('.team-modal-inner');
  const modalImg = modal && modal.querySelector('.modal-img');
  const modalTitle = modal && modal.querySelector('#team-modal-title');
  const modalRole = modal && modal.querySelector('.modal-role');
  const modalBio = modal && modal.querySelector('.modal-bio');
  const closeBtn = modal && modal.querySelector('.modal-close');

  document.querySelectorAll('.team-card').forEach(card => {
    card.addEventListener('click', () => {
      const name = card.dataset.name;
      const role = card.dataset.role;
      const bio = card.dataset.bio;
      const img = card.dataset.img;
      if (!modal) return;
      modalImg.src = img || '';
      modalImg.alt = name || '';
      modalTitle.textContent = name || '';
      modalRole.textContent = role || '';
      modalBio.textContent = bio || '';
      modal.classList.add('open');
      modal.setAttribute('aria-hidden','false');
      closeBtn && closeBtn.focus();
    });
  });

  closeBtn && closeBtn.addEventListener('click', () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
  });
  modal && modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden','true');
    }
  });

  // GALLERY FILTERING & LIGHTBOX
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.querySelector('.search-input');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox && lightbox.querySelector('.lb-img');
  const lbCaption = lightbox && lightbox.querySelector('.lb-caption');
  const lbClose = lightbox && lightbox.querySelector('.lb-close');
  const lbPrev = lightbox && lightbox.querySelector('.lb-prev');
  const lbNext = lightbox && lightbox.querySelector('.lb-next');

  let currentFilter = '*';
  let currentSearch = '';
  let currentIndex = 0;

  function filterGallery() {
    galleryItems.forEach(item => {
      const category = item.dataset.category;
      const title = item.dataset.title.toLowerCase();
      const matchFilter = currentFilter === '*' || category === currentFilter;
      const matchSearch = title.includes(currentSearch.toLowerCase());
      item.style.display = matchFilter && matchSearch ? 'block' : 'none';
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      filterGallery();
    });
  });

  searchInput && searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    filterGallery();
  });

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => {
      if (lightbox && item.style.display !== 'none') {
        currentIndex = Array.from(galleryItems).filter(i => i.style.display !== 'none').indexOf(item);
        openLightbox(item);
      }
    });
  });

  function openLightbox(item) {
    if (!lightbox) return;
    const img = item.querySelector('img');
    const caption = item.querySelector('figcaption');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = caption.textContent;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  lbClose && lbClose.addEventListener('click', closeLightbox);
  lightbox && lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  lbPrev && lbPrev.addEventListener('click', () => {
    const visibleItems = Array.from(galleryItems).filter(i => i.style.display !== 'none');
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    openLightbox(visibleItems[currentIndex]);
  });

  lbNext && lbNext.addEventListener('click', () => {
    const visibleItems = Array.from(galleryItems).filter(i => i.style.display !== 'none');
    currentIndex = (currentIndex + 1) % visibleItems.length;
    openLightbox(visibleItems[currentIndex]);
  });

  // FAQ TOGGLE
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const item = question.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const icon = question.querySelector('span:last-child');
      const isOpen = answer.style.display !== 'none';
      
      // Close all other FAQs
      document.querySelectorAll('.faq-answer').forEach(a => a.style.display = 'none');
      document.querySelectorAll('.faq-question span:last-child').forEach(i => i.textContent = '+');
      
      // Toggle current
      if (!isOpen) {
        answer.style.display = 'block';
        icon.textContent = '−';
      }
    });
  });

  // CONTACT FORM
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formMessage = document.getElementById('form-message');
      
      // Simple validation
      const name = contactForm.querySelector('#name').value.trim();
      const email = contactForm.querySelector('#email').value.trim();
      const message = contactForm.querySelector('#message').value.trim();
      
      if (!name || !email || !message) {
        formMessage.textContent = 'Please fill in all fields.';
        formMessage.style.background = '#ffebee';
        formMessage.style.color = '#c62828';
        formMessage.style.display = 'block';
        return;
      }
      
      // Success message
      formMessage.textContent = 'Thank you! We\'ve received your message and will be in touch soon.';
      formMessage.style.background = '#e8f5e9';
      formMessage.style.color = '#2e7d32';
      formMessage.style.display = 'block';
      
      // Reset form
      contactForm.reset();
      
      // Hide message after 5 seconds
      setTimeout(() => {
        formMessage.style.display = 'none';
      }, 5000);
    });
  }
});

// ENERGY CALCULATOR
function calculateSavings() {
  const buildingType = document.getElementById('building-type');
  const energyBill = document.getElementById('energy-bill');
  const resultDiv = document.getElementById('result');
  
  if (!buildingType || !energyBill || !resultDiv) return;
  
  const bill = parseFloat(energyBill.value);
  if (!bill || bill <= 0) {
    resultDiv.innerHTML = '<p style="color:#c62828;">Please enter a valid monthly energy bill amount.</p>';
    return;
  }
  
  const savingsPercent = buildingType.value === 'residential' ? 0.40 : 0.45;
  const yearlySavings = (bill * 12) * savingsPercent;
  const monthlyReduction = bill * savingsPercent;
  
  resultDiv.innerHTML = `
    <div style="background:rgba(11,102,54,0.1);padding:1rem;border-radius:8px;border-left:4px solid var(--accent);">
      <p style="color:#083a2a;margin:0;"><strong>Estimated Annual Savings:</strong></p>
      <p style="font-size:1.5rem;color:var(--accent);font-weight:700;margin:0.5rem 0;">$${yearlySavings.toFixed(0)}</p>
      <p style="color:var(--muted);margin:0;font-size:0.9rem;">Monthly reduction: $${monthlyReduction.toFixed(0)}</p>
    </div>
  `;
}