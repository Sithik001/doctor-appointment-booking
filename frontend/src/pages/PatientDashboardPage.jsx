import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  CalendarClock,
  X,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import SmartImage from '../components/SmartImage.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import DateSlotPicker from '../components/DateSlotPicker.jsx';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function PatientDashboardPage() {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('UPCOMING');

  // Cancel confirmation modal
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  // Reschedule modal
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleNotes, setRescheduleNotes] = useState('');
  const [rescheduling, setRescheduling] = useState(false);

  const loadAppointments = () => {
    setLoading(true);
    setError('');
    const params =
      user && user.role === 'PATIENT' ? { patientId: user.id } : {};
    api
      .getAppointments(params)
      .then((res) => setAppointments(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointments();
  }, [user?.id, user?.role]);

  const counts = useMemo(() => {
    return {
      UPCOMING: appointments.filter(
        (a) => a.status === 'CONFIRMED' || a.status === 'PENDING'
      ).length,
      COMPLETED: appointments.filter((a) => a.status === 'COMPLETED').length,
      CANCELLED: appointments.filter((a) => a.status === 'CANCELLED').length,
      ALL: appointments.length,
    };
  }, [appointments]);

  const filtered = useMemo(() => {
    if (activeTab === 'UPCOMING') {
      return appointments.filter(
        (a) => a.status === 'CONFIRMED' || a.status === 'PENDING'
      );
    }
    if (activeTab === 'COMPLETED') {
      return appointments.filter((a) => a.status === 'COMPLETED');
    }
    if (activeTab === 'CANCELLED') {
      return appointments.filter((a) => a.status === 'CANCELLED');
    }
    return appointments;
  }, [appointments, activeTab]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.cancelAppointment(cancelTarget.id, false);
      showToast(
        `Cancelled appointment with ${cancelTarget.doctor.name}.`,
        'info',
        'Appointment Cancelled'
      );
      setCancelTarget(null);
      loadAppointments();
    } catch (err) {
      showToast(err.message, 'error', 'Cancellation Failed');
    } finally {
      setCancelling(false);
    }
  };

  const openReschedule = (appt) => {
    setRescheduleTarget(appt);
    setRescheduleDate(appt.appointmentDate);
    setRescheduleSlot('');
    setRescheduleNotes(appt.notes || '');
  };

  const confirmReschedule = async () => {
    if (!rescheduleDate || !rescheduleSlot) {
      showToast('Please select a new date and time slot.', 'warning', 'Validation');
      return;
    }
    setRescheduling(true);
    try {
      await api.rescheduleAppointment(rescheduleTarget.id, {
        appointmentDate: rescheduleDate,
        timeSlot: rescheduleSlot,
        notes: rescheduleNotes,
      });
      showToast(
        `Rescheduled to ${rescheduleDate} at ${rescheduleSlot}.`,
        'success',
        'Appointment Rescheduled'
      );
      setRescheduleTarget(null);
      loadAppointments();
    } catch (err) {
      showToast(err.message, 'error', 'Reschedule Failed');
    } finally {
      setRescheduling(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div
          className="page-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <h1>My Appointments</h1>
            <p>
              {user
                ? `Viewing schedule for ${user.name} (${user.role})`
                : 'Sign in to manage your upcoming visits.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {!user && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={openAuthModal}
              >
                Sign In
              </button>
            )}
            <Link to="/doctors" className="btn btn-primary">
              <Plus size={17} /> Book New Visit
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--teal-50)', color: 'var(--teal-600)' }}
            >
              <CalendarDays size={22} />
            </div>
            <div>
              <div className="kpi-value">{counts.UPCOMING}</div>
              <div className="kpi-label">Upcoming Visits</div>
            </div>
          </div>
          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--blue-bg)', color: 'var(--blue-text)' }}
            >
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div className="kpi-value">{counts.COMPLETED}</div>
              <div className="kpi-label">Completed</div>
            </div>
          </div>
          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--rose-bg)', color: 'var(--rose-text)' }}
            >
              <XCircle size={22} />
            </div>
            <div>
              <div className="kpi-value">{counts.CANCELLED}</div>
              <div className="kpi-label">Cancelled</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {[
            ['UPCOMING', 'Upcoming'],
            ['COMPLETED', 'Completed'],
            ['CANCELLED', 'Cancelled'],
            ['ALL', 'All'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`tab-btn ${activeTab === key ? 'active' : ''}`}
              onClick={() => setActiveTab(key)}
            >
              {label}
              <span className="tab-count">{counts[key]}</span>
            </button>
          ))}
        </div>

        {error ? (
          <div className="empty-state">
            <h3>Unable to Load Appointments</h3>
            <p style={{ color: 'var(--slate-500)' }}>{error}</p>
            <button type="button" className="btn btn-primary" onClick={loadAppointments}>
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="appointments-list">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 110 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CalendarDays size={26} />
            </div>
            <h3>No {activeTab.toLowerCase()} appointments</h3>
            <p style={{ color: 'var(--slate-500)', maxWidth: 420 }}>
              Explore our specialists to book your next consultation in seconds.
            </p>
            <Link to="/doctors" className="btn btn-primary">
              Browse Doctors
            </Link>
          </div>
        ) : (
          <div className="appointments-list">
            {filtered.map((appt) => {
              const canModify =
                appt.status === 'PENDING' || appt.status === 'CONFIRMED';
              return (
                <article key={appt.id} className="appointment-card">
                  <div className="appt-left">
                    <SmartImage
                      src={appt.doctor?.photoUrl}
                      alt={appt.doctor?.name}
                      className="appt-avatar"
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <Link
                          to={`/doctors/${appt.doctor?.id}`}
                          style={{ fontWeight: 700, fontSize: '1.04rem' }}
                        >
                          {appt.doctor?.name}
                        </Link>
                        <StatusBadge status={appt.status} />
                      </div>
                      <div
                        style={{
                          fontSize: '0.82rem',
                          color: 'var(--teal-700)',
                          fontWeight: 600,
                          marginTop: 2,
                        }}
                      >
                        {appt.doctor?.specialization} • $
                        {Number(appt.doctor?.fee || 0).toFixed(0)}
                      </div>
                      <div className="appt-details">
                        <span className="appt-detail">
                          <CalendarDays size={14} color="var(--teal-600)" />
                          {appt.appointmentDate}
                        </span>
                        <span className="appt-detail">
                          <Clock size={14} color="var(--teal-600)" />
                          {appt.timeSlot}
                        </span>
                        <span className="appt-detail">
                          <MapPin size={14} color="var(--teal-600)" />
                          {appt.doctor?.clinicName}
                        </span>
                      </div>
                      {appt.notes && (
                        <p
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--slate-500)',
                            marginTop: 6,
                          }}
                        >
                          <strong>Notes:</strong> {appt.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="appt-actions">
                    {canModify && (
                      <>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openReschedule(appt)}
                        >
                          <CalendarClock size={15} /> Reschedule
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => setCancelTarget(appt)}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {appt.status === 'CANCELLED' && (
                      <Link
                        to={`/doctors/${appt.doctor?.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Book Again
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div
          className="overlay-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCancelTarget(null);
          }}
        >
          <div className="modal-panel" style={{ maxWidth: 440 }}>
            <div className="panel-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={20} color="#DC2626" />
                Cancel Appointment?
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setCancelTarget(null)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="panel-body">
              <p style={{ color: 'var(--slate-600)', fontSize: '0.94rem' }}>
                Are you sure you want to cancel your visit with{' '}
                <strong>{cancelTarget.doctor?.name}</strong> on{' '}
                <strong>{cancelTarget.appointmentDate}</strong> at{' '}
                <strong>{cancelTarget.timeSlot}</strong>? This will free up the
                slot for other patients.
              </p>
            </div>
            <div className="panel-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setCancelTarget(null)}
              >
                Keep Visit
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={cancelling}
                onClick={confirmCancel}
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="overlay-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRescheduleTarget(null);
          }}
        >
          <div className="modal-panel">
            <div className="panel-header">
              <div>
                <h3>Reschedule Appointment</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                  {rescheduleTarget.doctor?.name} •{' '}
                  {rescheduleTarget.doctor?.specialization}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setRescheduleTarget(null)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="panel-body">
              <DateSlotPicker
                doctor={rescheduleTarget.doctor}
                selectedDate={rescheduleDate}
                onDateChange={setRescheduleDate}
                selectedSlot={rescheduleSlot}
                onSlotChange={setRescheduleSlot}
              />
              <div className="form-field" style={{ marginTop: 16 }}>
                <label>Update Notes (Optional)</label>
                <textarea
                  className="textarea"
                  value={rescheduleNotes}
                  onChange={(e) => setRescheduleNotes(e.target.value)}
                />
              </div>
            </div>
            <div className="panel-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRescheduleTarget(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={rescheduling || !rescheduleSlot}
                onClick={confirmReschedule}
              >
                {rescheduling ? 'Saving...' : 'Save New Time'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
