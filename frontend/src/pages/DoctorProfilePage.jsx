import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  Briefcase,
  Building2,
  CalendarCheck2,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import SmartImage from '../components/SmartImage.jsx';
import DateSlotPicker, {
  getNextAvailableDate,
} from '../components/DateSlotPicker.jsx';
import { WEEK_DAYS } from '../constants/healthcareData.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedAppt, setConfirmedAppt] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    setConfirmedAppt(null);
    api
      .getDoctorById(id)
      .then((doc) => {
        setDoctor(doc);
        setSelectedDate(getNextAvailableDate(doc.availableDays));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to confirm your appointment.', 'warning');
      openAuthModal();
      return;
    }
    if (!selectedDate || !selectedSlot) {
      showToast(
        'Please select both a date and an available time slot.',
        'warning',
        'Incomplete Selection'
      );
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
      setConfirmedAppt(created);
      setSelectedSlot('');
      setNotes('');
      setRefreshKey((k) => k + 1);
      showToast(
        `Your appointment with ${doctor.name} is confirmed for ${created.appointmentDate} at ${created.timeSlot}.`,
        'success',
        'Booking Confirmed'
      );
    } catch (err) {
      showToast(err.message, 'error', 'Could Not Book Slot');
      setRefreshKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <div className="container">
          <div className="skeleton" style={{ height: 32, width: 160, marginBottom: 20 }} />
          <div className="profile-layout">
            <div className="skeleton" style={{ height: 480 }} />
            <div className="skeleton" style={{ height: 520 }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="page-shell">
        <div className="container">
          <div className="empty-state">
            <h3>Doctor Profile Not Found</h3>
            <p style={{ color: 'var(--slate-500)' }}>{error}</p>
            <Link to="/doctors" className="btn btn-primary">
              Back to Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const availableSet = new Set(
    (doctor.availableDays || '')
      .split(',')
      .map((d) => d.trim().toUpperCase())
  );

  return (
    <div className="page-shell">
      <div className="container">
        <Link
          to="/doctors"
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 18, paddingLeft: 0 }}
        >
          <ArrowLeft size={16} /> Back to Doctors Directory
        </Link>

        <div className="profile-layout">
          {/* Left Column: Doctor Bio, Schedule & Clinic */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div className="card">
              <div className="profile-hero">
                <SmartImage
                  src={doctor.photoUrl}
                  alt={doctor.name}
                  className="profile-photo"
                />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginBottom: 8,
                    }}
                  >
                    <span className="spec-chip" style={{ marginBottom: 0 }}>
                      {doctor.specialization}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: 'var(--navy-900)',
                      }}
                    >
                      <Star size={15} fill="#F59E0B" color="#F59E0B" />
                      {Number(doctor.rating).toFixed(1)} rating
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.78rem',
                        color: 'var(--emerald-text)',
                        fontWeight: 600,
                      }}
                    >
                      <ShieldCheck size={15} /> Verified
                    </span>
                  </div>

                  <h1 style={{ fontSize: '1.75rem', marginBottom: 10 }}>
                    {doctor.name}
                  </h1>

                  <div className="doctor-meta-list" style={{ margin: '0 0 12px' }}>
                    <div className="doctor-meta-row">
                      <Briefcase size={16} />
                      <span>{doctor.experienceYears} years clinical experience</span>
                    </div>
                    <div className="doctor-meta-row">
                      <Building2 size={16} />
                      <span>{doctor.clinicName}</span>
                    </div>
                    <div className="doctor-meta-row">
                      <MapPin size={16} />
                      <span>{doctor.clinicAddress}</span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'baseline',
                      gap: 8,
                      background: 'var(--teal-50)',
                      border: '1px solid var(--teal-100)',
                      padding: '8px 14px',
                      borderRadius: 11,
                    }}
                  >
                    <strong
                      style={{
                        fontSize: '1.25rem',
                        color: 'var(--teal-800)',
                        fontFamily: 'var(--font-display)',
                      }}
                    >
                      ${Number(doctor.fee).toFixed(0)}
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--teal-700)' }}>
                      per consultation
                    </span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--slate-100)',
                  paddingTop: 20,
                }}
              >
                <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>
                  About {doctor.name}
                </h3>
                <p style={{ color: 'var(--slate-600)', fontSize: '0.94rem', lineHeight: 1.7 }}>
                  {doctor.bio ||
                    'Dedicated specialist delivering evidence-based, patient-first care in a modern clinical environment.'}
                </p>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--slate-100)',
                  marginTop: 20,
                  paddingTop: 20,
                }}
              >
                <h3 style={{ fontSize: '1.05rem', marginBottom: 4 }}>
                  Weekly Schedule
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--slate-500)' }}>
                  Highlighted days indicate active clinic hours (9:00 AM – 5:00 PM).
                </p>
                <div className="day-pills">
                  {WEEK_DAYS.map((day) => (
                    <span
                      key={day}
                      className={`day-pill ${
                        availableSet.has(day) ? 'active' : ''
                      }`}
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontSize: '1.05rem', marginBottom: 4 }}>
                Clinic Facility
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)' }}>
                {doctor.clinicName} — {doctor.clinicAddress}
              </p>
              <div className="clinic-banner">
                <SmartImage
                  src={doctor.clinicPhotoUrl}
                  alt={doctor.clinicName}
                  fallbackType="clinic"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Booking Panel */}
          <div className="card" style={{ position: 'sticky', top: 96 }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>
              Book Your Appointment
            </h2>
            <p
              style={{
                fontSize: '0.84rem',
                color: 'var(--slate-500)',
                marginBottom: 18,
              }}
            >
              Real-time backend validation prevents double booking.
            </p>

            {confirmedAppt && (
              <div
                style={{
                  background: 'var(--emerald-bg)',
                  border: '1px solid var(--emerald-border)',
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 18,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <CheckCircle2
                  size={20}
                  color="#059669"
                  style={{ flexShrink: 0, marginTop: 2 }}
                />
                <div style={{ fontSize: '0.86rem', color: '#065F46' }}>
                  <strong>Appointment Confirmed!</strong>{' '}
                  {confirmedAppt.appointmentDate} at {confirmedAppt.timeSlot}.{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/appointments')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#047857',
                      fontWeight: 700,
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    View My Appointments
                  </button>
                </div>
              </div>
            )}

            {!user ? (
              <div
                style={{
                  background: 'var(--bg-page)',
                  border: '1px dashed var(--slate-300)',
                  borderRadius: 14,
                  padding: '28px 20px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div className="empty-icon" style={{ width: 48, height: 48 }}>
                  <Lock size={22} />
                </div>
                <h3 style={{ fontSize: '1.05rem' }}>Sign In to Book</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--slate-500)', maxWidth: 300 }}>
                  Only signed-in users can book an appointment with {doctor.name}.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={openAuthModal}
                >
                  Sign In / Register
                </button>
              </div>
            ) : (
            <form
              onSubmit={handleBook}
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              <DateSlotPicker
                doctor={doctor}
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                selectedSlot={selectedSlot}
                onSlotChange={setSelectedSlot}
                refreshKey={refreshKey}
              />

              <div className="form-field">
                <label htmlFor="profile-notes">
                  Symptoms / Visit Notes (Optional)
                </label>
                <textarea
                  id="profile-notes"
                  className="textarea"
                  placeholder="Share symptoms, medications, or questions for the doctor..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div
                style={{
                  background: 'var(--bg-page)',
                  border: '1px solid var(--slate-200)',
                  borderRadius: 12,
                  padding: 14,
                  fontSize: '0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--slate-500)' }}>Patient</span>
                  <strong>{user?.name || 'Not signed in'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--slate-500)' }}>Date & Slot</span>
                  <strong>
                    {selectedDate || '—'} {selectedSlot ? `• ${selectedSlot}` : ''}
                  </strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid var(--slate-200)',
                    paddingTop: 6,
                    marginTop: 2,
                  }}
                >
                  <span style={{ color: 'var(--slate-600)', fontWeight: 600 }}>
                    Consultation Fee
                  </span>
                  <strong style={{ color: 'var(--teal-700)', fontSize: '1rem' }}>
                    ${Number(doctor.fee).toFixed(2)}
                  </strong>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={submitting || !selectedSlot}
              >
                <CalendarCheck2 size={18} />
                {submitting ? 'Confirming...' : 'Confirm Appointment'}
              </button>
            </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
