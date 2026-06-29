import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { User, Calendar, Clock, CheckCircle2, XCircle, Inbox } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FB } from '../api';
import { FACILITIES } from '../constants';
import { G } from '../constants';
import { Card, Btn, Modal, FTextarea, Alert, Spinner, PageHeader } from '../components/UI';

export default function AdminApprovalsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loadingBk, setLoadingBk] = useState(true);
  const [rejectId, setRejectId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectErr, setRejectErr] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (user?.role !== 'admin') return undefined;
    return FB.listenBookings(user.uid, true, (b) => {
      setBookings(b);
      setLoadingBk(false);
    });
  }, [user?.uid, user?.role]);

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const approveBooking = async (id) => {
    try {
      await FB.updateBooking(id, { status: 'approved', adminNote: 'Approved by admin' });
      setToast({ type: 'success', msg: 'Booking approved.' });
    } catch {
      setToast({ type: 'error', msg: 'Failed to update.' });
    }
  };

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      setRejectErr('Enter a rejection reason');
      return;
    }
    try {
      await FB.updateBooking(rejectId, { status: 'rejected', adminNote: rejectReason });
      setRejectId(null);
      setRejectReason('');
      setRejectErr('');
      setToast({ type: 'success', msg: 'Booking rejected with reason.' });
    } catch {
      setToast({ type: 'error', msg: 'Failed to update.' });
    }
  };

  const pending = bookings.filter((b) => b.status === 'pending');

  return (
    <div className="cc-page">
      <PageHeader title="Admin approvals" subtitle="Review and action pending facility requests" />

      {toast && (
        <Alert type={toast.type} onClose={() => setToast(null)}>
          {toast.msg}
        </Alert>
      )}

      {loadingBk ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <Spinner size={32} />
        </div>
      ) : !pending.length ? (
        <div className="cc-panel" style={{ borderRadius: 12, padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16, color: G.green }}>
            <Inbox size={48} strokeWidth={1.25} opacity={0.85} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 16, color: G.text }}>All caught up</p>
          <p style={{ fontSize: 13, color: G.muted, marginTop: 6 }}>There are no pending booking requests.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {pending.map((b) => {
            const f = FACILITIES.find((x) => x.id === b.facilityId);
            return (
              <Card key={b.id} hover={false}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <p style={{ fontSize: 10, color: G.muted, fontFamily: 'ui-monospace, monospace', marginBottom: 6 }}>{b.id}</p>
                    <p style={{ fontWeight: 700, fontSize: 16, color: G.text }}>{f?.name || b.facilityId}</p>
                    <p style={{ fontSize: 12, color: G.muted, marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <User size={14} /> {b.userName}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Calendar size={14} /> {b.date}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={14} /> {b.start}–{b.end}
                      </span>
                    </p>
                    <p style={{ fontSize: 13, color: G.textSec, marginTop: 10, fontStyle: 'italic', lineHeight: 1.5 }}>&ldquo;{b.purpose}&rdquo;</p>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Btn variant="success" size="sm" onClick={() => approveBooking(b.id)} style={{ gap: 6 }}>
                      <CheckCircle2 size={16} /> Approve
                    </Btn>
                    <Btn
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        setRejectId(b.id);
                        setRejectReason('');
                        setRejectErr('');
                      }}
                      style={{ gap: 6 }}
                    >
                      <XCircle size={16} /> Reject
                    </Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={!!rejectId} onClose={() => setRejectId(null)} title="Reject booking">
        <p style={{ fontSize: 13, color: G.muted, marginBottom: 16 }}>This note will be visible to the requester.</p>
        <FTextarea
          label="Reason *"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          rows={3}
          placeholder="e.g. Room reserved for examinations during this period"
          error={rejectErr}
        />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Btn variant="ghost" onClick={() => setRejectId(null)}>
            Cancel
          </Btn>
          <Btn variant="danger" onClick={confirmReject}>
            Confirm rejection
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
