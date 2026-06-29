/**
 * REST client for json-server. In Vite dev, requests go to /api/* (see vite.config proxy).
 * Set VITE_API_URL (e.g. http://localhost:3001) if you serve the built app without the proxy.
 */
function apiUrl(path) {
  const custom = import.meta.env.VITE_API_URL;
  if (custom) return `${String(custom).replace(/\/$/, '')}${path}`;
  if (import.meta.env.DEV) return `/api${path}`;
  return `http://localhost:3001${path}`;
}

const POLL_MS = 2000;

async function fetchJSON(path, options = {}) {
  const { headers: h, ...rest } = options;
  const headers = { ...h };
  if (rest.body != null && typeof rest.body === 'string') {
    headers['Content-Type'] = 'application/json';
  }
  const r = await fetch(apiUrl(path), { ...rest, headers });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || r.statusText || String(r.status));
  }
  if (r.status === 204) return null;
  const text = await r.text();
  return text ? JSON.parse(text) : null;
}

export async function pingApi() {
  try {
    await fetchJSON('/events');
    return true;
  } catch {
    return false;
  }
}

const USER_KEY = 'cc_user';

/** Same shape as the old Firebase demo layer: methods used by the UI */
export const FB = {
  async signUp(email, password, name, role) {
    const existing = await fetchJSON(`/users?email=${encodeURIComponent(email)}`);
    if (Array.isArray(existing) && existing.length) {
      throw new Error('Email already registered');
    }
    const row = await fetchJSON('/users', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        name,
        role,
        createdAt: new Date().toISOString(),
      }),
    });
    const user = { uid: String(row.id), email: row.email, name: row.name, role: row.role };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  async signIn(email, password) {
    const rows = await fetchJSON(`/users?email=${encodeURIComponent(email)}`);
    const u = Array.isArray(rows) ? rows[0] : null;
    if (!u || u.password !== password) {
      throw new Error('Invalid email or password');
    }
    const user = { uid: String(u.id), email: u.email, name: u.name, role: u.role };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  async signOut() {
    localStorage.removeItem(USER_KEY);
  },

  onAuthChange(cb) {
    try {
      const raw = localStorage.getItem(USER_KEY);
      const u = raw ? JSON.parse(raw) : null;
      setTimeout(() => cb(u), 0);
    } catch {
      setTimeout(() => cb(null), 0);
    }
    return () => {};
  },

  listenBookings(userId, isAdmin, cb) {
    let cancelled = false;
    async function load() {
      if (cancelled) return;
      try {
        const all = await fetchJSON('/bookings');
        const list = Array.isArray(all) ? all : [];
        cb(isAdmin ? list : list.filter((b) => String(b.userId) === String(userId)));
      } catch {
        cb([]);
      }
    }
    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  },

  async addBooking(booking) {
    const payload = {
      ...booking,
      userId: String(booking.userId),
      createdAt: booking.createdAt || new Date().toISOString(),
    };
    return fetchJSON('/bookings', { method: 'POST', body: JSON.stringify(payload) });
  },

  async updateBooking(id, data) {
    await fetchJSON(`/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  listenEvents(cb) {
    let cancelled = false;
    async function load() {
      if (cancelled) return;
      try {
        const evs = await fetchJSON('/events?_sort=start&_order=asc');
        cb(Array.isArray(evs) ? evs : []);
      } catch {
        cb([]);
      }
    }
    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  },

  async addEvent(event) {
    const id = `E${Date.now().toString(36)}`;
    const payload = {
      id,
      title: event.title,
      category: event.category,
      desc: event.desc,
      start: event.start,
      end: event.end,
      venue: event.venue,
      capacity: event.capacity,
      organiser: event.organiser,
      createdAt: event.createdAt || new Date().toISOString(),
    };
    return fetchJSON('/events', { method: 'POST', body: JSON.stringify(payload) });
  },

  async deleteEvent(id) {
    const rsvps = await fetchJSON(`/rsvps?eventId=${encodeURIComponent(id)}`);
    const list = Array.isArray(rsvps) ? rsvps : [];
    await Promise.all(list.map((r) => fetchJSON(`/rsvps/${r.id}`, { method: 'DELETE' })));
    await fetchJSON(`/events/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  listenRSVPs(_userId, cb) {
    let cancelled = false;
    async function load() {
      if (cancelled) return;
      try {
        const all = await fetchJSON('/rsvps');
        cb(Array.isArray(all) ? all : []);
      } catch {
        cb([]);
      }
    }
    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  },

  async addRSVP(rsvp) {
    const payload = {
      ...rsvp,
      userId: String(rsvp.userId),
      createdAt: rsvp.createdAt || new Date().toISOString(),
    };
    return fetchJSON('/rsvps', { method: 'POST', body: JSON.stringify(payload) });
  },

  async deleteRSVP(id) {
    await fetchJSON(`/rsvps/${id}`, { method: 'DELETE' });
  },
};
