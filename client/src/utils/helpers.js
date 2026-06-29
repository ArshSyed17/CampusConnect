import { FACILITIES } from '../constants';

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

export const fmtDT = (iso) =>
  iso ? new Date(iso).toLocaleString('en-MY', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

export const facName = (id) => FACILITIES.find((f) => f.id === id)?.name || id;

export const typeColor = (t) =>
  ({ room: '#059669', lab: '#0d9488', court: '#d97706', hall: '#047857' }[t] || '#64748b');

export const typeLabel = (t) =>
  ({ room: 'Lecture Room', lab: 'Computer Lab', court: 'Sports Court', hall: 'Hall' }[t] || t);

export const catColor = (c) =>
  ({ academic: '#059669', sports: '#10b981', social: '#0d9488', career: '#d97706' }[c] || '#64748b');

export const refPreview = (id) => String(id ?? '').slice(0, 12);
