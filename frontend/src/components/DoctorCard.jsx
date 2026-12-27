import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Briefcase, CalendarPlus } from 'lucide-react';
import SmartImage from './SmartImage.jsx';

export function isDoctorAvailableToday(availableDays = '') {
  const todayShort = new Date()
    .toLocaleDateString('en-US', { weekday: 'short' })
    .toUpperCase();
  return availableDays
    .split(',')
    .map((d) => d.trim().toUpperCase())
    .includes(todayShort);
}

export default function DoctorCard({ doctor, onQuickBook }) {
  const availToday = isDoctorAvailableToday(doctor.availableDays);

  return (
    <article className="doctor-card">
      <Link to={`/doctors/${doctor.id}`} className="doctor-media">
        <SmartImage
          src={doctor.photoUrl}
          alt={doctor.name}
          fallbackType="doctor"
        />
        <span className="rating-chip">
          <Star size={13} fill="#F59E0B" color="#F59E0B" />
          {Number(doctor.rating).toFixed(1)}
        </span>
        <span className={`availability-pill ${availToday ? 'today' : 'later'}`}>
          {availToday && <span className="pulse-dot" />}
          {availToday ? 'Available Today' : 'Next Slot Soon'}
        </span>
      </Link>

      <div className="doctor-body">
        <span className="spec-chip">{doctor.specialization}</span>
        <Link to={`/doctors/${doctor.id}`} className="doctor-name">
          {doctor.name}
        </Link>

        <div className="doctor-meta-list">
          <div className="doctor-meta-row">
            <Briefcase size={15} />
            <span>{doctor.experienceYears} years experience</span>
          </div>
          <div className="doctor-meta-row">
            <MapPin size={15} />
            <span>{doctor.clinicName}</span>
          </div>
        </div>

        <div className="doctor-footer">
          <div className="doctor-fee">
            <strong>${Number(doctor.fee).toFixed(0)}</strong>
            <span>Consultation fee</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link
              to={`/doctors/${doctor.id}`}
              className="btn btn-secondary btn-sm"
            >
              Profile
            </Link>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onQuickBook?.(doctor)}
            >
              <CalendarPlus size={15} />
              Book
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
