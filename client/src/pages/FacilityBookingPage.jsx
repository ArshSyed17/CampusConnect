import { useEffect, useState } from 'react';
import { MapPin, Users, CalendarPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FB } from '../api';
import { FACILITIES } from '../constants';
import { G } from '../constants';
import {
  Card,
  Btn,
  Modal,
  FInput,
  FTextarea,
  Alert,
  Spinner,
  EmptyState,
  Pill,
  PageHeader,
  TabBar,
  TabButton,
  StatusBadge,
} from '../components/UI';
import { FacilityTypeIcon } from '../components/icons';
import { facName, typeColor, typeLabel, refPreview } from '../utils/helpers';
import { CalendarDays } from 'lucide-react';

export default function FacilityBookingPage() {
  const { user, apiOk } = useAuth();
  const [tab, setTab] = useState('browse');
  const [typeF, setTypeF] = useState('');
  const [capF, setCapF] = useState('');
  const [bookModal, setBook] = useState(null);
  const [bkDate, setBkDate] = useState('');
  const [bkStart, setBkStart] = useState('09:00');
  const [bkEnd, setBkEnd] = useState('11:00');
  const [bkPurp, setBkPurp] = useState('');
  const [errors, setErrors] = useState({});
  const [conflictErr, setConflictErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingBk, setLoadingBk] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    return FB.listenBookings(user.uid, user.role === 'admin', (b) => {
      setBookings(b);
      setLoadingBk(false);
    });
  }, [user.uid, user.role]);

  const myBookings = user.role === 'admin' ? bookings : bookings.filter((b) => String(b.userId) === String(user.uid));
  const filtered = FACILITIES.filter((f) => (!typeF || f.type === typeF) && (!capF || f.capacity >= parseInt(capF, 10)));

  const openBook = (f) => {
    setBook(f);
    setBkDate('');
    setBkPurp('');
    setErrors({});
    setConflictErr('');
  };

  const submitBooking = async () => {
    const e = {};
    if (!bkDate || bkDate < today) e.date = 'Select a future date';
    const sh = parseInt(bkStart, 10);
    if (sh < 7 || sh >= 22) e.start = 'Must be 07:00–22:00';
    const [ss, sm] = bkStart.split(':').map(Number);
    const [es, em] = bkEnd.split(':').map(Number);
    if (es * 60 + em - (ss * 60 + sm) < 30) e.end = 'Min 30 min after start';
    if (bkPurp.trim().length < 10) e.purp = 'Min 10 characters';
    setErrors(e);
    if (Object.keys(e).length) return;

    const conflict = bookings.some(
      (b) =>
        b.facilityId === bookModal.id &&
        b.date === bkDate &&
        !['rejected', 'cancelled'].includes(b.status) &&
        (() => {
          const [bs, bsm] = b.start.split(':').map(Number);
          const [be, bem] = b.end.split(':').map(Number);
          return ss * 60 + sm < be * 60 + bem && es * 60 + em > bs * 60 + bsm;
        })()
    );
    if (conflict) {
      setConflictErr('This facility is already booked for that time slot.');
      return;
    }

    setSaving(true);
    try {
      const bk = {
        userId: user.uid,
        userName: user.name,
        facilityId: bookModal.id,
        date: bkDate,
        start: bkStart,
        end: bkEnd,
        purpose: bkPurp,
        status: 'pending',
        adminNote: '',
        createdAt: new Date().toISOString(),
      };
      await FB.addBooking(bk);
      setBook(null);
      setToast({ type: 'success', msg: `Booking submitted for ${bookModal.name}. Pending admin approval.` });
    } catch {
      setToast({ type: 'error', msg: 'Failed to submit booking. Please try again.' });
    }
    setSaving(false);
  };

  const cancelBooking = async (id) => {
    try {
      await FB.updateBooking(id, { status: 'cancelled' });
      setToast({ type: 'success', msg: 'Booking cancelled.' });
    } catch {
      setToast({ type: 'error', msg: 'Failed to cancel. Try again.' });
    }
  };

  return (
    <div className="cc-page">
      <PageHeader
        title="Facility booking"
        subtitle="Browse spaces and manage your reservations"
        aside={apiOk ? <Pill color={G.green}>JSON Server</Pill> : null}
      />

      <TabBar>
        <TabButton active={tab === 'browse'} onClick={() => setTab('browse')}>
          Browse facilities
        </TabButton>
        <TabButton active={tab === 'mine'} onClick={() => setTab('mine')}>
          My bookings
        </TabButton>
      </TabBar>

      {toast && (
        <Alert type={toast.type} onClose={() => setToast(null)}>
          {toast.msg}
        </Alert>
      )}

      {tab === 'browse' && (
        <>
          <div className="cc-panel" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 22, padding: '1.1rem 1.25rem', borderRadius: 12, alignItems: 'flex-end' }}>
            <div>
              <p style={{ fontSize: 10, fontWeight: 600, color: G.muted, marginBottom: 6, letterSpacing: 0.08 }}>TYPE</p>
              <select
                value={typeF}
                onChange={(e) => setTypeF(e.target.value)}
                className="cc-input"
                style={{ padding: '9px 12px', fontSize: 13, color: G.text, fontFamily: 'inherit', minWidth: 160 }}
              >
                <option value="">All types</option>
                <option value="room">Lecture room</option>
                <option value="lab">Computer lab</option>
                <option value="court">Sports court</option>
                <option value="hall">Hall</option>
              </select>
            </div>
            <div>
              <p style={{ fontSize: 10, fontWeight: 600, color: G.muted, marginBottom: 6, letterSpacing: 0.08 }}>MIN CAPACITY</p>
              <input
                type="number"
                value={capF}
                onChange={(e) => setCapF(e.target.value)}
                placeholder="Any"
                min="1"
                className="cc-input"
                style={{ padding: '9px 12px', width: 120, fontSize: 13, color: G.text, fontFamily: 'inherit' }}
              />
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <Pill color={G.accent}>{filtered.length} facilities</Pill>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(288px,1fr))', gap: 16 }}>
            {filtered.map((f) => (
              <Card key={f.id} glow={typeColor(f.type)}>
                <div
                  style={{
                    height: 88,
                    borderRadius: 12,
                    background: `linear-gradient(145deg, ${typeColor(f.type)}22, ${typeColor(f.type)}06)`,
                    border: `1px solid ${typeColor(f.type)}25`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06)`,
                  }}
                >
                  <FacilityTypeIcon type={f.type} size={36} color={typeColor(f.type)} />
                </div>
                <p style={{ fontWeight: 700, fontSize: 15, color: G.text, marginBottom: 6 }}>{f.name}</p>
                <p style={{ fontSize: 12, color: G.muted, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} /> {f.loc}
                  </span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Users size={13} /> {f.capacity}
                  </span>
                </p>
                <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                  <Pill color={typeColor(f.type)} small>
                    {typeLabel(f.type)}
                  </Pill>
                  <StatusBadge status={f.status} />
                </div>
                <Btn onClick={() => f.status !== 'maintenance' && openBook(f)} disabled={f.status === 'maintenance'} style={{ width: '100%', justifyContent: 'center', gap: 8 }}>
                  <CalendarPlus size={17} />
                  {f.status === 'maintenance' ? 'Under maintenance' : 'Book now'}
                </Btn>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === 'mine' &&
        (loadingBk ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
            <Spinner size={32} />
          </div>
        ) : !myBookings.length ? (
          <EmptyState
            icon={CalendarDays}
            title="No bookings yet"
            sub="Browse facilities to create your first reservation."
            action={
              <Btn onClick={() => setTab('browse')} style={{ marginTop: 8 }}>
                Browse facilities
              </Btn>
            }
          />
        ) : (
          <div className="cc-panel" style={{ borderRadius: 12, padding: '0.5rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${G.border}` }}>
                  {['Reference', 'Facility', 'Date', 'Time', 'Purpose', 'Status', 'Action'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '12px 14px',
                        textAlign: 'left',
                        color: G.muted,
                        fontWeight: 600,
                        fontSize: 10,
                        letterSpacing: 0.08,
                        textTransform: 'uppercase',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myBookings.map((b) => (
                  <tr key={b.id} style={{ borderBottom: `1px solid ${G.border}` }}>
                    <td style={{ padding: '12px 14px', color: G.muted, fontSize: 11, fontFamily: 'ui-monospace, monospace' }}>{refPreview(b.id)}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: G.text }}>{facName(b.facilityId)}</td>
                    <td style={{ padding: '12px 14px', color: G.textSec }}>{b.date}</td>
                    <td style={{ padding: '12px 14px', color: G.textSec, whiteSpace: 'nowrap' }}>
                      {b.start}–{b.end}
                    </td>
                    <td style={{ padding: '12px 14px', color: G.muted, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.purpose}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <StatusBadge status={b.status} />
                      {b.adminNote && <p style={{ fontSize: 10, color: G.muted, marginTop: 4 }}>{b.adminNote}</p>}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      {b.status === 'pending' && (
                        <Btn variant="danger" size="sm" onClick={() => cancelBooking(b.id)}>
                          Cancel
                        </Btn>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      <Modal open={!!bookModal} onClose={() => setBook(null)} title={bookModal ? `Book: ${bookModal.name}` : ''}>
        <div
          className="cc-panel"
          style={{
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 20,
            fontSize: 13,
            color: G.accent,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <MapPin size={15} /> {bookModal?.loc}
          </span>
          <span style={{ opacity: 0.35 }}>|</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Users size={15} /> Capacity {bookModal?.capacity}
          </span>
        </div>
        <FInput label="Date *" type="date" value={bkDate} min={today} onChange={(e) => setBkDate(e.target.value)} error={errors.date} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FInput label="Start *" type="time" value={bkStart} onChange={(e) => setBkStart(e.target.value)} error={errors.start} />
          <FInput label="End *" type="time" value={bkEnd} onChange={(e) => setBkEnd(e.target.value)} error={errors.end} />
        </div>
        <FTextarea label="Purpose *" value={bkPurp} onChange={(e) => setBkPurp(e.target.value)} rows={3} placeholder="Describe the purpose (min 10 characters)" error={errors.purp} />
        {conflictErr && <Alert type="error">{conflictErr}</Alert>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => setBook(null)}>
            Cancel
          </Btn>
          <Btn onClick={submitBooking} loading={saving}>
            Submit booking
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
