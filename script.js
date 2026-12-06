(() => {
  'use strict';

  const root = document.documentElement;
  const progress = document.querySelector('.scroll-progress span');
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#mobileMenu');
  const allNavLinks = [...document.querySelectorAll('.desktop-nav a, .mobile-menu a')];
  const sections = [...document.querySelectorAll('main section[id]')];
  const bookingForm = document.querySelector('#bookingForm');
  const feedback = document.querySelector('#formFeedback');
  const copyBooking = document.querySelector('#copyBooking');
  const dateInput = document.querySelector('input[name="date"]');
  const serviceInput = document.querySelector('select[name="service"]');
  const year = document.querySelector('#year');

  const SADEL_CONFIG = {
    // Isi dengan nomor bisnis SADEL tanpa +, spasi, atau tanda baca.
    // Contoh format: 628xxxxxxxxxx
    whatsappNumber: ''
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function updateProgress() {
    if (!progress) return;
    const max = root.scrollHeight - window.innerHeight;
    const pct = max > 0 ? clamp((window.scrollY / max) * 100, 0, 100) : 0;
    progress.style.transform = `scaleX(${pct / 100})`;
  }

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateProgress();
      header?.classList.toggle('scrolled', window.scrollY > 8);
      scrollTicking = false;
    });
  }, { passive: true });
  updateProgress();
  window.addEventListener('resize', updateProgress);
  if ('ResizeObserver' in window) new ResizeObserver(updateProgress).observe(document.body);

  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Buka menu');
    mobileMenu.hidden = true;
  }

  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.classList.toggle('open', !open);
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Buka menu' : 'Tutup menu');
    mobileMenu.hidden = open;
  });

  if (menuToggle && mobileMenu && header) {
    header.classList.add('nav-ready');
    menuToggle.hidden = false;
    window.matchMedia('(max-width: 1100px)').addEventListener('change', closeMobileMenu);
  }
  allNavLinks.forEach(link => link.addEventListener('click', () => {
    if (mobileMenu && !mobileMenu.hidden && mobileMenu.contains(link)) {
      closeMobileMenu();
      const destination = document.getElementById(link.hash.slice(1));
      if (destination) {
        destination.setAttribute('tabindex', '-1');
        destination.focus({ preventScroll: true });
      }
    }
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
      closeMobileMenu();
      menuToggle.focus();
    }
  });
  const businessContact = document.querySelector('#businessContact');
  const businessNumber = SADEL_CONFIG.whatsappNumber.replace(/\D/g, '');
  if (businessContact && /^\d{8,15}$/.test(businessNumber)) {
    businessContact.href = 'https://wa.me/' + businessNumber;
    businessContact.target = '_blank';
    businessContact.rel = 'noopener noreferrer';
    businessContact.textContent = 'WhatsApp ↗';
  }

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        allNavLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -48% 0px', threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
  }

  if (dateInput) {
    const now = new Date();
    const iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = iso;
  }

  const estimate = document.querySelector('#sessionEstimate');
  const timingOutput = document.querySelector('#sessionTiming');
  const range = document.querySelector('#sessionRange');
  const preview = document.querySelector('#bookingPreview');
  const sendWhatsApp = document.querySelector('#sendWhatsApp');
  let revision = 0;
  const clock = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`;
  function updateSession() {
    const api = window.SadelBookingRules;
    if (!bookingForm || !estimate || !timingOutput || !range || typeof api?.sessionTiming !== 'function') return;
    const time = bookingForm.elements.time.value;
    const duration = Number(bookingForm.elements.duration.value);
    const timing = api.sessionTiming(time, duration);
    const text = !time || !duration ? 'Pilih jam mulai dan durasi.' : timing.error || `${clock(timing.start)}–${clock(timing.end)} · ${duration} menit (simulasi)`;
    if (timingOutput.textContent !== text) timingOutput.textContent = text;
    const valid = Boolean(time && duration && !timing.error);
    estimate.dataset.state = !time || !duration ? 'empty' : valid ? 'valid' : 'invalid';
    range.style.transform = valid ? `translateX(${(timing.start - 360) / 1020 * 100}%) scaleX(${duration / 1020})` : 'scaleX(0)';
    document.querySelectorAll('.service').forEach(card => {
      const link = card.querySelector('[data-booking-service]');
      card.toggleAttribute('data-selected', Boolean(serviceInput?.value && link?.dataset.bookingService === serviceInput.value));
    });
  }
  function formatDate(value) {
    if (!value) return '-';
    const date = new Date(`${value}T00:00:00`);
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
  }

  function buildPayload() {
    const data = new FormData(bookingForm);
    const name = String(data.get('name') || '').trim();
    const date = String(data.get('date') || '');
    const time = String(data.get('time') || '');
    const service = String(data.get('service') || '');
    const duration = Number(data.get('duration') || 0);
    const players = String(data.get('players') || '');
    const contact = String(data.get('contact') || '').trim();
    const notes = String(data.get('notes') || '').trim();

    return {
      name,
      date,
      time,
      service,
      duration,
      players,
      contact,
      notes
    };
  }

  function formatMessage({ name, date, time, service, duration, players, contact, notes }) {
    return [
        'Halo SADEL, saya ingin mengajukan sesi padel.',
        `Nama: ${name}`,
        `Tanggal: ${formatDate(date)}`,
        `Waktu mulai: ${time || '-'}`,
        `Sesi: ${serviceInput?.selectedOptions[0]?.textContent || service || '-'}`,
        `Durasi: ${duration ? `${duration} menit` : '-'}`,
        `Pemain: ${players || '-'}`,
        `Kontak: ${contact || '-'}`,
        `Catatan: ${notes || '-'}`
    ].join('\n');
  }

  function clearFieldErrors() {
    bookingForm.querySelectorAll('[aria-invalid="true"]').forEach(field => field.removeAttribute('aria-invalid'));
    bookingForm.querySelectorAll('.field-error').forEach(error => { error.hidden = true; error.textContent = ''; });
    feedback.removeAttribute('data-error');
  }
  function markError(field, message) {
    const error = document.getElementById(`err-${field.name}`);
    field.setAttribute('aria-invalid', 'true');
    if (error) { error.textContent = message; error.hidden = false; }
    field.focus();
    feedback.setAttribute('data-error', '');
    return message;
  }
  function validateBooking(payload) {
    clearFieldErrors();
    const invalid = Array.from(bookingForm.elements).find(field => field.willValidate && !field.validity.valid);
    if (invalid) return markError(invalid, invalid.validity.valueMissing ? 'Kolom ini wajib diisi.' : 'Periksa format atau rentang nilai pada kolom ini.');
    const error = window.SadelBookingRules.validate(payload);
    if (!error) return '';
    const key = error.includes('nama') ? 'name' : error.includes('kontak') ? 'contact' : error.includes('durasi') || error.includes('Durasi') ? 'duration' : error.includes('tanggal') || error.includes('berlalu') ? 'date' : error.includes('waktu') || error.includes('jam') ? 'time' : !payload.service ? 'service' : 'players';
    return markError(bookingForm.elements.namedItem(key), error);
  }

  function showPreview(message, payload) {
    preview.hidden = false;
    document.querySelector('#bookingMessage').value = message;
    const timing = window.SadelBookingRules.sessionTiming(payload.time, payload.duration);
    const values = {service: serviceInput.selectedOptions[0].textContent, date: formatDate(payload.date), time: `${clock(timing.start)}–${clock(timing.end)} · ${payload.duration} menit`, players: payload.players, name: payload.name, contact: payload.contact, notes: payload.notes || '—'};
    Object.entries(values).forEach(([key, value]) => { document.querySelector(`[data-summary="${key}"]`).textContent = value; });
    if (sendWhatsApp && /^\d{8,15}$/.test(businessNumber)) {
      sendWhatsApp.href = `https://wa.me/${businessNumber}?text=${encodeURIComponent(message)}`;
      sendWhatsApp.hidden = false;
    }
  }

  bookingForm?.addEventListener('submit', event => {
    event.preventDefault();
    const payload = buildPayload();
    const error = validateBooking(payload);
    if (error) {
      preview.hidden = true;
      feedback.textContent = error;
      return;
    }

    const message = formatMessage(payload);
    showPreview(message, payload);
    document.querySelector('#previewTitle').focus();
    if (/^\d{8,15}$/.test(businessNumber)) {
      feedback.textContent = 'Periksa ringkasan sebelum membuka WhatsApp. Pemesanan belum dikonfirmasi.';
    } else {
      feedback.textContent = 'Ringkasan siap disalin. Ini demo; tidak ada pesan yang dikirim.';
    }
  });

  copyBooking?.addEventListener('click', async () => {
    const payload = buildPayload();
    const error = validateBooking(payload);
    if (error) {
      preview.hidden = true;
      feedback.textContent = error;
      return;
    }
    const message = formatMessage(payload);
    showPreview(message, payload);
    const copyRevision = revision;
    try {
      await navigator.clipboard.writeText(message);
      if (copyRevision !== revision) return;
      feedback.textContent = 'Ringkasan permintaan sudah disalin.';
    } catch {
      if (copyRevision !== revision) return;
      const message = document.querySelector('#bookingMessage');
      message.closest('details').open = true;
      message.focus(); message.select();
      feedback.textContent = 'Papan klip tidak tersedia. Salin teks yang dipilih secara manual.';
    }
  });

  document.querySelectorAll('[data-booking-service]').forEach(link => {
    link.addEventListener('click', () => {
      const service = link.getAttribute('data-booking-service');
      if (serviceInput && service && serviceInput.value !== service) {
        serviceInput.value = service;
        serviceInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });

  document.querySelector('#fillExample')?.addEventListener('click', () => {
    if (!bookingForm) return;
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const localDate = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const sample = {name:'Pemain Contoh',date:localDate,time:'10:00',service:'Court rental',duration:'60',players:'4',contact:'0000000000'};
    for (const [name,value] of Object.entries(sample)) {const field=bookingForm.elements.namedItem(name);if(field && !field.value) field.value=value;}
    bookingForm.dispatchEvent(new Event('input',{bubbles:true}));
    feedback.textContent = 'Kolom kosong diisi dengan data contoh. Periksa detail sebelum menyiapkan ringkasan.';
  });

  bookingForm?.addEventListener('input', () => {
    revision += 1;
    clearFieldErrors();
    if (feedback) feedback.textContent = '';
    preview.hidden = true;
    if (sendWhatsApp) { sendWhatsApp.hidden = true; sendWhatsApp.href = '#booking'; }
    updateSession();
  });

  if (bookingForm && typeof window.SadelBookingRules?.validate === 'function') {
    bookingForm.hidden = false;
    if (estimate && typeof window.SadelBookingRules.sessionTiming === 'function') {
      estimate.hidden = false;
      updateSession();
    }
    document.querySelector('#bookingUnavailable')?.setAttribute('hidden', '');
  }

  if (year) year.textContent = String(new Date().getFullYear());
})();
