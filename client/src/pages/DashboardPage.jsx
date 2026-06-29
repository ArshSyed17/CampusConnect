import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Sparkles, Clock, CheckCircle2, Star, Bus, Map, MessageSquareText, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FB } from '../api';
import { Card, StatCard, Pill, Spinner, PageHeader, StatusBadge } from '../components/UI';
import { G } from '../constants';
import { fmtDate, facName, catColor } from '../utils/helpers';

export default function DashboardPage() {
  const { user, apiOk } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [rsvps, setRsvps] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubs = [];
    unsubs.push(
      FB.listenBookings(user.uid, user.role === 'admin', (b) => {
        setBookings(b);
        setLoading(false);
      })
    );
    unsubs.push(FB.listenRSVPs(user.uid, (r) => setRsvps(r)));
    unsubs.push(FB.listenEvents((e) => setEvents(e)));
    return () => unsubs.forEach((u) => u());
  }, [user.uid, user.role]);

  const myBookings = user.role === 'admin' ? bookings : bookings.filter((b) => String(b.userId) === String(user.uid));
  const myRsvps = rsvps.filter((r) => String(r.userId) === String(user.uid));
  const pending = myBookings.filter((b) => b.status === 'pending').length;
  const approved = myBookings.filter((b) => b.status === 'approved').length;

  const tiles = [
    { Icon: CalendarDays, label: 'Book a room', desc: 'Reserve campus facilities', color: G.accent, to: '/booking' },
    { Icon: Sparkles, label: 'Event hub', desc: 'Browse and RSVP', color: G.teal, to: '/events' },
    { Icon: Bus, label: 'Shuttle tracker', desc: 'Coming soon', color: G.teal, to: null },
    { Icon: Map, label: 'Campus map', desc: 'Coming soon', color: G.green, to: null },
    { Icon: MessageSquareText, label: 'Feedback', desc: 'Coming soon', color: G.amber, to: null },
  ];

  return (
    <div className="cc-page">
      <PageHeader
        title={`Welcome, ${user.name}`}
        subtitle={apiOk ? `Synced with API · ${user.email}` : user.email}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon={CalendarDays} label="My bookings" value={myBookings.length} color={G.accent} loading={loading} />
        <StatCard icon={Clock} label="Pending" value={pending} color={G.amber} loading={loading} />
        <StatCard icon={CheckCircle2} label="Approved" value={approved} color={G.green} loading={loading} />
        <StatCard icon={Star} label="RSVPs" value={myRsvps.length} color={G.teal} loading={loading} />
      </div>

      <h2 style={{ fontSize: 11, fontWeight: 700, color: G.muted, letterSpacing: 0.12, textTransform: 'uppercase', marginBottom: 14 }}>
        Services
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 14, marginBottom: 28 }}>
        {tiles.map(({ Icon, label, desc, color, to }) =>
          to ? (
            <Link key={label} to={to} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Card glow={color} style={{ textAlign: 'left', padding: '1.35rem', height: '100%' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: `linear-gradient(145deg, ${color}25, ${color}08)`,
                    border: `1px solid ${color}28`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  <Icon size={22} color={color} strokeWidth={2} />
                </div>
                <p style={{ fontWeight: 700, fontSize: 14, color, marginBottom: 4 }}>{label}</p>
                <p style={{ fontSize: 12, color: G.muted, marginBottom: 10 }}>{desc}</p>
                <span style={{ fontSize: 12, fontWeight: 600, color: G.accent, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  Open <ChevronRight size={14} />
                </span>
              </Card>
            </Link>
          ) : (
            <Card key={label} hover={false} style={{ textAlign: 'left', padding: '1.35rem', opacity: 0.65 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Icon size={22} color={G.muted} strokeWidth={2} />
              </div>
              <p style={{ fontWeight: 700, fontSize: 14, color: G.textSec, marginBottom: 4 }}>{label}</p>
              <p style={{ fontSize: 12, color: G.muted }}>{desc}</p>
            </Card>
          )
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16 }}>
        <Card hover={false}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: G.textSec }}>Recent bookings</p>
            {apiOk && <Pill color={G.green}>Synced</Pill>}
          </div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '1.25rem' }}>
              <Spinner />
            </div>
          ) : (
            myBookings.slice(0, 4).map((b) => (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderBottom: `1px solid ${G.border}`,
                }}
              >
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: G.text }}>{facName(b.facilityId)}</p>
                  <p style={{ fontSize: 11, color: G.muted }}>
                    {b.date} · {b.start}–{b.end}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))
          )}
          {!loading && !myBookings.length && (
            <p style={{ fontSize: 13, color: G.muted, textAlign: 'center', padding: '1.25rem 0' }}>No bookings yet</p>
          )}
        </Card>

        <Card hover={false}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: G.textSec }}>My event RSVPs</p>
            {apiOk && <Pill color={G.green}>Synced</Pill>}
          </div>
          {myRsvps.slice(0, 4).map((r) => {
            const ev = events.find((e) => e.id === r.eventId);
            return ev ? (
              <div
                key={r.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderBottom: `1px solid ${G.border}`,
                }}
              >
                <p style={{ fontSize: 13, fontWeight: 600, color: G.text }}>{ev.title}</p>
                <Pill color={catColor(ev.category)} small>
                  {fmtDate(ev.start)}
                </Pill>
              </div>
            ) : null;
          })}
          {!myRsvps.length && (
            <p style={{ fontSize: 13, color: G.muted, textAlign: 'center', padding: '1.25rem 0' }}>No RSVPs yet</p>
          )}
        </Card>
      </div>
    </div>
  );
}
