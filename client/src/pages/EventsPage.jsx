import { useEffect, useState } from 'react';
import { MapPin, User, Calendar, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FB } from '../api';
import { FACILITIES } from '../constants';
import { G } from '../constants';
import {
  Card,
  Btn,
  Pill,
  Alert,
  Spinner,
  EmptyState,
  FInput,
  FTextarea,
  FSelect,
  PageHeader,
  TabBar,
  TabButton,
} from '../components/UI';
import { EventCategoryIcon } from '../components/icons';
import { fmtDT, facName, catColor } from '../utils/helpers';
import { Sparkles, Star, Plus } from 'lucide-react';

const CAT_LABELS = [
  { c: '', l: 'All' },
  { c: 'academic', l: 'Academic' },
  { c: 'sports', l: 'Sports' },
  { c: 'social', l: 'Social' },
  { c: 'career', l: 'Career' },
];

export default function EventsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('browse');
  const [catF, setCatF] = useState('');
  const [events, setEvents] = useState([]);
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [evTitle, setEvTitle] = useState('');
  const [evCat, setEvCat] = useState('academic');
  const [evDesc, setEvDesc] = useState('');
  const [evStart, setEvStart] = useState('');
  const [evEnd, setEvEnd] = useState('');
  const [evVenue, setEvVenue] = useState('F01');
  const [evCap, setEvCap] = useState('');
  const [evErr, setEvErr] = useState({});

  useEffect(() => {
    const u1 = FB.listenEvents((e) => {
      setEvents(e);
      setLoading(false);
    });
    const u2 = FB.listenRSVPs(user.uid, (r) => setRsvps(r));
    return () => {
      u1();
      u2();
    };
  }, [user.uid]);

  const myRsvps = rsvps.filter((r) => String(r.userId) === String(user.uid));
  const filtered = catF ? events.filter((e) => e.category === catF) : events;

  const doRSVP = async (evId) => {
    const ev = events.find((e) => e.id === evId);
    if (!ev) return;
    const cnt = rsvps.filter((r) => r.eventId === evId).length;
    if (cnt >= ev.capacity) {
      setToast({ type: 'error', msg: 'This event is fully booked.' });
      return;
    }
    setSaving(true);
    try {
      await FB.addRSVP({
        eventId: evId,
        userId: user.uid,
        userName: user.name,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      });
      setToast({ type: 'success', msg: `RSVP confirmed for "${ev.title}".` });
    } catch {
      setToast({ type: 'error', msg: 'RSVP failed. Please try again.' });
    }
    setSaving(false);
  };

  const cancelRSVP = async (evId) => {
    const r = myRsvps.find((x) => x.eventId === evId);
    if (!r) return;
    try {
      await FB.deleteRSVP(r.id);
      setToast({ type: 'success', msg: 'RSVP cancelled.' });
    } catch {
      setToast({ type: 'error', msg: 'Failed to cancel RSVP.' });
    }
  };

  const delEvent = async (id) => {
    try {
      await FB.deleteEvent(id);
      setToast({ type: 'success', msg: 'Event removed.' });
    } catch {
      setToast({ type: 'error', msg: 'Failed to delete event.' });
    }
  };

  const submitEvent = async () => {
    const e = {};
    if (evTitle.trim().length < 5) e.title = 'Min 5 characters';
    if (evDesc.trim().length < 10) e.desc = 'Min 10 characters';
    const min24 = new Date(Date.now() + 86400000);
    if (!evStart || new Date(evStart) < min24) e.start = 'Must be at least 24 hours from now';
    if (!evEnd || evEnd <= evStart) e.end = 'End must be after start';
    const cap = parseInt(evCap, 10);
    if (!cap || cap < 1 || cap > 5000) e.cap = 'Between 1 and 5000';
    setEvErr(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await FB.addEvent({
        title: evTitle,
        category: evCat,
        desc: evDesc,
        start: evStart,
        end: evEnd,
        venue: evVenue,
        capacity: cap,
        organiser: user.name,
        createdAt: new Date().toISOString(),
      });
      setTab('browse');
      setToast({ type: 'success', msg: `"${evTitle}" published.` });
      setEvTitle('');
      setEvDesc('');
      setEvStart('');
      setEvEnd('');
      setEvCap('');
    } catch {
      setToast({ type: 'error', msg: 'Failed to publish event.' });
    }
    setSaving(false);
  };

  return (
    <div className="cc-page">
      <PageHeader
        title="Event hub"
        subtitle="Discover sessions and manage RSVPs"
        aside={
          user.role === 'admin' ? (
            <Btn onClick={() => setTab('create')} style={{ gap: 8 }}>
              <Plus size={18} /> Create event
            </Btn>
          ) : null
        }
      />

      <TabBar>
        <TabButton active={tab === 'browse'} accent={G.accent} onClick={() => setTab('browse')}>
          Browse
        </TabButton>
        <TabButton active={tab === 'mine'} accent={G.accent} onClick={() => setTab('mine')}>
          My RSVPs
        </TabButton>
        {user.role === 'admin' && (
          <TabButton active={tab === 'create'} accent={G.accent} onClick={() => setTab('create')}>
            Create
          </TabButton>
        )}
      </TabBar>

      {toast && (
        <Alert type={toast.type} onClose={() => setToast(null)}>
          {toast.msg}
        </Alert>
      )}

      {tab === 'browse' && (
        <>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
            {CAT_LABELS.map(({ c, l }) => (
              <button
                key={c || 'all'}
                type="button"
                onClick={() => setCatF(c)}
                className="cc-panel cc-panel--hover"
                style={{
                  padding: '8px 18px',
                  borderRadius: 99,
                  border: `1px solid ${catF === c ? catColor(c) || G.accent : G.border}`,
                  background: catF === c ? `${catColor(c) || G.accent}14` : G.surface,
                  color: catF === c ? catColor(c) || G.accent : G.muted,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: 'inherit',
                }}
              >
                {l}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
              <Spinner size={32} />
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
              {filtered.map((ev) => {
                const myRSVP = myRsvps.find((r) => r.eventId === ev.id);
                const cnt = rsvps.filter((r) => r.eventId === ev.id).length;
                const full = cnt >= ev.capacity;
                const pct = Math.min(100, Math.round((cnt / ev.capacity) * 100));
                const col = catColor(ev.category);
                return (
                  <Card key={ev.id} glow={col}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          background: `linear-gradient(145deg, ${col}28, ${col}08)`,
                          border: `1px solid ${col}30`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <EventCategoryIcon category={ev.category} size={22} color={col} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <Pill color={col} small>
                          {ev.category}
                        </Pill>
                      </div>
                      {user.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => delEvent(ev.id)}
                          title="Remove event"
                          style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(248,113,113,0.25)',
                            borderRadius: 10,
                            color: G.red,
                            cursor: 'pointer',
                            padding: 8,
                            display: 'flex',
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    <p style={{ fontWeight: 700, fontSize: 15, color: G.text, marginBottom: 8 }}>{ev.title}</p>
                    <p style={{ fontSize: 12, color: G.muted, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={13} /> {fmtDT(ev.start)}
                    </p>
                    <p style={{ fontSize: 12, color: G.muted, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={13} /> {facName(ev.venue)}
                      </span>
                      <span style={{ opacity: 0.35 }}>·</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <User size={13} /> {ev.organiser}
                      </span>
                    </p>
                    <p style={{ fontSize: 13, color: G.textSec, marginBottom: 14, lineHeight: 1.55 }}>{ev.desc}</p>
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 11, color: G.muted }}>Attendance</span>
                        <span style={{ fontSize: 11, color: full ? G.red : G.green, fontWeight: 600 }}>
                          {cnt}/{ev.capacity}
                          {full ? ' · Full' : ''}
                        </span>
                      </div>
                      <div style={{ height: 5, background: 'rgba(255,255,255,.06)', borderRadius: 99, overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            borderRadius: 99,
                            background: `linear-gradient(90deg,${full ? G.red : G.green},${full ? `${G.red}88` : G.accent})`,
                            width: `${pct}%`,
                            transition: 'width .6s',
                          }}
                        />
                      </div>
                    </div>
                    {myRSVP ? (
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Pill color={G.green}>RSVP confirmed</Pill>
                        <Btn variant="danger" size="sm" onClick={() => cancelRSVP(ev.id)}>
                          Cancel RSVP
                        </Btn>
                      </div>
                    ) : full ? (
                      <Pill color={G.red}>Fully booked</Pill>
                    ) : (
                      <Btn onClick={() => doRSVP(ev.id)} loading={saving} style={{ width: '100%', justifyContent: 'center' }}>
                        RSVP now
                      </Btn>
                    )}
                  </Card>
                );
              })}
              {!filtered.length && !loading && (
                <EmptyState icon={Sparkles} title="No events" sub="Try another category or check back later." />
              )}
            </div>
          )}
        </>
      )}

      {tab === 'mine' &&
        (!myRsvps.length ? (
          <EmptyState
            icon={Star}
            title="No RSVPs yet"
            sub="Browse events and reserve your seat."
            action={
              <Btn onClick={() => setTab('browse')} style={{ marginTop: 8 }}>
                Browse events
              </Btn>
            }
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
            {myRsvps.map((r) => {
              const ev = events.find((e) => e.id === r.eventId);
              return ev ? (
                <Card key={r.id} glow={catColor(ev.category)}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: `${catColor(ev.category)}20`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <EventCategoryIcon category={ev.category} size={20} color={catColor(ev.category)} />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: 14, color: G.text }}>{ev.title}</p>
                      <p style={{ fontSize: 11, color: G.muted }}>{fmtDT(ev.start)}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: G.muted, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} /> {facName(ev.venue)}
                  </p>
                  <Pill color={G.green} small>
                    Confirmed
                  </Pill>
                  <Btn variant="danger" size="sm" onClick={() => cancelRSVP(ev.id)} style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}>
                    Cancel RSVP
                  </Btn>
                </Card>
              ) : null;
            })}
          </div>
        ))}

      {tab === 'create' && user.role === 'admin' && (
        <div style={{ maxWidth: 620 }}>
          <Card hover={false}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 22, color: G.text }}>Create event</h2>
            <FInput label="Title *" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} placeholder="e.g. Annual technology career fair" error={evErr.title} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FSelect label="Category *" value={evCat} onChange={(e) => setEvCat(e.target.value)}>
                <option value="academic">Academic</option>
                <option value="sports">Sports</option>
                <option value="social">Social</option>
                <option value="career">Career</option>
              </FSelect>
              <FInput label="Max capacity *" type="number" value={evCap} onChange={(e) => setEvCap(e.target.value)} min="1" max="5000" placeholder="e.g. 200" error={evErr.cap} />
            </div>
            <FTextarea label="Description *" value={evDesc} onChange={(e) => setEvDesc(e.target.value)} rows={3} placeholder="Describe the event" error={evErr.desc} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <FInput label="Start *" type="datetime-local" value={evStart} onChange={(e) => setEvStart(e.target.value)} error={evErr.start} />
              <FInput label="End *" type="datetime-local" value={evEnd} onChange={(e) => setEvEnd(e.target.value)} error={evErr.end} />
            </div>
            <FSelect label="Venue *" value={evVenue} onChange={(e) => setEvVenue(e.target.value)}>
              {FACILITIES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </FSelect>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <Btn onClick={submitEvent} loading={saving}>
                Publish
              </Btn>
              <Btn variant="ghost" onClick={() => setTab('browse')}>
                Cancel
              </Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
