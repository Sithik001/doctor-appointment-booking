import React, { useEffect, useState } from 'react';
import { X, CalendarCheck2, MapPin, Star, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import SmartImage from './SmartImage.jsx';
import DateSlotPicker, { getNextAvailableDate } from './DateSlotPicker.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../services/api.js';

export default function BookingDrawer({ doctor, onClose, onBooked }) {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(() =>
    getNextAvailableDate(doctor?.availableDays)
  );
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (doctor) {
      setSelectedDate(getNextAvailableDate(doctor.availableDays));
      setSelectedSlot('');
      setNotes('');
      setConfirmed(null);
    }
  }, [doctor]);

  if (!doctor) return null;

  const handleConfirm = async () => {
    if (!user) {
      showToast('Please sign in or select a patient profile first.', 'warning');
      openAuthModal();
      return;
    }
    if (!selectedDate) {
      showToast('Please choose an appointment date.', 'warning', 'Validation');
      return;
    }
    if (!selectedSlot) {
      showToast('Please select an available time slot.', 'warning', 'Validation');
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.bookAppointment({
        patientId: user.id,
        doctorId: doctor.id,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        notes,
      });
      setConfirmed(created);
      setRefreshKey((k) => k + 1);
      showToast(
        `Confirmed with ${doctor.name} on ${selectedDate} at ${selectedSlot}.`,
        'success',
        'Appointment Booked'
      );
      onBooked?.(created);
    } catch (err) {
      showToast(err.message, 'error', 'Booking Failed');
      setRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="overlay-backdrop drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel" role="dialog" aria-modal="true">
        <div className="panel-header">
          <div>
            <h3 style={{ fontSize: '1.15rem' }}>Book Appointment</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
              Real-time slot availability
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close booking drawer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="panel-body">
          {/* Doctor mini header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: 14,
              borderRadius: 14,
              background: 'var(--bg-page)',
              border: '1px solid var(--slate-200)',
              marginBottom: 20,
            }}
          >
            <SmartImage
              src={doctor.photoUrl}
              alt={doctor.name}
              style={{
                width: 64,
                height: 64,
                borderRadius: 12,
                objectFit: 'cover',
                objectPosition: 'center top',
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                {doctor.name}
              </div>
              <div
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--teal-700)',
                  fontWeight: 600,
                }}
              >
                {doctor.specialization} • ${Number(doctor.fee).toFixed(0)}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.78rem',
                  color: 'var(--slate-500)',
                  marginTop: 2,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <Star size={12} fill="#F59E0B" color="#F59E0B" />
                  {Number(doctor.rating).toFixed(1)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <MapPin size={12} />
                  {doctor.clinicName}
                </span>
              </div>
            </div>
          </div>

          {confirmed ? (
            <div
              style={{
                textAlign: 'center',
                padding: '28px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--emerald-bg)',
                  color: 'var(--emerald-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircle2 size={34} />
              </div>
              <h3>Appointment Confirmed!</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                You are booked with <strong>{doctor.name}</strong> on{' '}
                <strong>{confirmed.appointmentDate}</strong> at{' '}
                <strong>{confirmed.timeSlot}</strong>.
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <Link
                  to="/appointments"
                  className="btn btn-primary"
                  onClick={onClose}
                >
                  View My Appointments
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <DateSlotPicker
                doctor={doctor}
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                selectedSlot={selectedSlot}
                onSlotChange={setSelectedSlot}
                refreshKey={refreshKey}
              />

              <div className="form-field">
                <label htmlFor="drawer-notes">
                  Symptoms / Reason for Visit (Optional)
                </label>
                <textarea
                  id="drawer-notes"
                  className="textarea"
                  placeholder="e.g., Routine checkup, recurring headaches, skin rash follow-up..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {selectedSlot && (
                <div
                  style={{
                    background: 'var(--teal-50)',
                    border: '1px solid var(--teal-200)',
                    borderRadius: 12,
                    padding: '12px 14px',
                    fontSize: '0.86rem',
                    color: 'var(--teal-800)',
                  }}
                >
                  <strong>Ready to book:</strong> {selectedDate} at{' '}
                  <strong>{selectedSlot}</strong> • Patient:{' '}
                  <strong>{user?.name || 'Sign in required'}</strong>
                </div>
              )}
            </div>
          )}
        </div>

        {!confirmed && (
          <div className="panel-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={submitting || !selectedSlot}
              onClick={handleConfirm}
            >
              <CalendarCheck2 size={17} />
              {submitting ? 'Booking...' : `Confirm ($${Number(doctor.fee).toFixed(0)})`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
