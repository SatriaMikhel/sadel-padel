/* Pure booking rules, shared by the browser and Node tests. */
(function(root) {
  'use strict';
  function sessionTiming(time, duration) {
    if (!/^\d{2}:\d{2}$/.test(time || '')) return {error: 'Pilih jam mulai.'};
    const [h,m] = time.split(':').map(Number);
    const start = h * 60 + m;
    if (h > 23 || m > 59 || m % 30 || start < 360 || start > 1320) return {error: 'Pilih waktu mulai 06.00–22.00 dengan interval 30 menit.'};
    if (![60,90,120].includes(duration)) return {error: 'Pilih durasi yang tersedia.'};
    const end = start + duration;
    if (end > 1380) return {error: 'Durasi melewati jam tutup 23.00.'};
    return {error: '', start, end};
  }
  function validate(payload, now = new Date()) {
    if (!String(payload.name || '').trim()) return 'Masukkan nama yang valid.';
    const contact = String(payload.contact || '').trim();
    if (!/^\+?[\d\s()-]+$/.test(contact) || !/^\d{8,15}$/.test(contact.replace(/\D/g, ''))) return 'Masukkan nomor kontak yang valid (8–15 digit).';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.date || '') || !/^\d{2}:\d{2}$/.test(payload.time || '')) return 'Pilih tanggal dan waktu.';
    const timing = sessionTiming(payload.time, payload.duration);
    if (timing.error) return timing.error;
    const appointment = new Date(payload.date + 'T' + payload.time + ':00');
    const [year, month, day] = payload.date.split('-').map(Number);
    if (!Number.isFinite(appointment.getTime()) || appointment.getFullYear() !== year ||
        appointment.getMonth() + 1 !== month || appointment.getDate() !== day) return 'Pilih tanggal yang valid.';
    if (appointment < now) return 'Pilih waktu yang belum berlalu.';
    if (!['Court rental','Coaching','Open play','Event'].includes(payload.service) || !['2','3','4','5+'].includes(payload.players)) return 'Pilih sesi dan jumlah pemain.';
    return '';
  }
  const api = {validate, sessionTiming};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SadelBookingRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
