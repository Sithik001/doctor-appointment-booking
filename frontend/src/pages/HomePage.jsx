import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
  Clock,
  Star,
  Sparkles,
  HeartPulse,
  CheckCircle2,
} from 'lucide-react';
import SmartImage from '../components/SmartImage.jsx';
import DoctorCard from '../components/DoctorCard.jsx';
import DoctorCardSkeleton from '../components/DoctorCardSkeleton.jsx';
import {
  CLINIC_GALLERY,
  DEPARTMENTS,
  HERO_IMAGE,
  TESTIMONIALS,
} from '../constants/healthcareData.js';
import { api } from '../services/api.js';

export default function HomePage({ onQuickBook }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [specCounts, setSpecCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = () => {
    setLoading(true);
    setError('');
    Promise.all([api.getDoctors({ sortBy: 'rating' }), api.getSpecializations()])
      .then(([docs, specs]) => {
        setDoctors(Array.isArray(docs) ? docs : []);
        const map = {};
        (Array.isArray(specs) ? specs : []).forEach((s) => {
          map[s.name] = s.count;
        });
        setSpecCounts(map);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/doctors?search=${encodeURIComponent(q)}` : '/doctors');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-eyebrow">
              <HeartPulse size={15} />
              Trusted Multi-Specialty Care Network
            </div>

            <h1 className="hero-title">
              Compassionate Care, <span>Booked in Seconds</span>
            </h1>

            <p className="hero-subtitle">
              Discover board-certified specialists, explore real-time clinic
              availability, and confirm your appointment instantly without phone
              queues or double bookings.
            </p>

            <form className="hero-search-bar" onSubmit={handleHeroSearch}>
              <Search size={19} color="#64748B" />
              <input
                type="text"
                placeholder="Search doctor, specialty, or clinic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Find Doctors
                <ArrowRight size={16} />
              </button>
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Cardiology', 'Dermatology', 'Pediatrics', 'Neurology'].map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="filter-chip"
                    onClick={() =>
                      navigate(`/doctors?specialization=${encodeURIComponent(tag)}`)
                    }
                  >
                    {tag}
                  </button>
                )
              )}
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{doctors.length || '8'}+</strong>
                <span>Verified Specialists</span>
              </div>
              <div className="hero-stat">
                <strong>6</strong>
                <span>Medical Departments</span>
              </div>
              <div className="hero-stat">
                <strong>4.9★</strong>
                <span>Average Patient Rating</span>
              </div>
              <div className="hero-stat">
                <strong>24/7</strong>
                <span>Online Slot Booking</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-card">
              <SmartImage
                src={HERO_IMAGE}
                alt="Modern bright CareBridge medical clinic interior"
                fallbackType="clinic"
              />
            </div>

            <div className="floating-card top-left">
              <div
                className="floating-icon"
                style={{ background: 'var(--emerald-bg)', color: 'var(--emerald-text)' }}
              >
                <ShieldCheck size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Verified Doctors
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                  Board-certified team
                </div>
              </div>
            </div>

            <div className="floating-card bottom-right">
              <div
                className="floating-icon"
                style={{ background: 'var(--teal-50)', color: 'var(--teal-600)' }}
              >
                <CalendarCheck size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Instant Confirmation
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                  Zero double-bookings
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Departments Grid */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Specialties</span>
              <h2 className="section-title">Browse by Department</h2>
              <p className="section-desc">
                Select a medical specialty to explore available doctors, fees,
                and same-day appointment slots.
              </p>
            </div>
            <Link to="/doctors" className="btn btn-secondary">
              All Departments <ArrowRight size={16} />
            </Link>
          </div>

          <div className="dept-grid">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.name}
                type="button"
                className="dept-card"
                onClick={() =>
                  navigate(
                    `/doctors?specialization=${encodeURIComponent(dept.name)}`
                  )
                }
              >
                <div className="dept-thumb">
                  <SmartImage
                    src={dept.image}
                    alt={dept.name}
                    fallbackType="clinic"
                  />
                </div>
                <div className="dept-body">
                  <div className="dept-name">{dept.name}</div>
                  <div className="dept-count">
                    {specCounts[dept.name]
                      ? `${specCounts[dept.name]} Specialist${
                          specCounts[dept.name] > 1 ? 's' : ''
                        }`
                      : dept.subtitle}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Top Rated Team</span>
              <h2 className="section-title">Featured Specialists</h2>
              <p className="section-desc">
                Meet our highest-rated physicians ready for in-clinic visits.
              </p>
            </div>
            <Link to="/doctors" className="btn btn-primary">
              View All Doctors <ArrowRight size={16} />
            </Link>
          </div>

          {error ? (
            <div className="empty-state">
              <div className="empty-icon">
                <HeartPulse size={26} />
              </div>
              <h3>Backend API Unavailable</h3>
              <p style={{ color: 'var(--slate-500)', maxWidth: 460 }}>
                {error}
              </p>
              <button type="button" className="btn btn-primary" onClick={loadData}>
                Retry Connection
              </button>
            </div>
          ) : (
            <div className="doctors-grid doctors-grid-4">
              {loading ? (
                <DoctorCardSkeleton count={4} />
              ) : (
                doctors
                  .slice(0, 4)
                  .map((doc) => (
                    <DoctorCard
                      key={doc.id}
                      doctor={doc}
                      onQuickBook={onQuickBook}
                    />
                  ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Simple Process</span>
              <h2 className="section-title">How CareBridge Works</h2>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-icon-box">
                <Search size={24} />
              </div>
              <h3 style={{ marginBottom: 8, fontSize: '1.12rem' }}>
                1. Find the Right Specialist
              </h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                Search by doctor, clinic, or specialty and filter by today’s
                availability and consultation fee range.
              </p>
            </div>

            <div className="step-card">
              <div className="step-icon-box">
                <Clock size={24} />
              </div>
              <h3 style={{ marginBottom: 8, fontSize: '1.12rem' }}>
                2. Pick a Live Time Slot
              </h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                View real-time openings directly from our scheduling database
                so already-booked slots are instantly locked.
              </p>
            </div>

            <div className="step-card">
              <div className="step-icon-box">
                <CheckCircle2 size={24} />
              </div>
              <h3 style={{ marginBottom: 8, fontSize: '1.12rem' }}>
                3. Confirm & Manage Easily
              </h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                Share your visit notes upfront, then track, reschedule, or
                cancel anytime from your Patient Dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clinic Facilities Gallery */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Our Facilities</span>
              <h2 className="section-title">Modern, Calming Clinics</h2>
              <p className="section-desc">
                Designed with natural light, acoustic privacy, and modern
                diagnostics to put every patient at ease.
              </p>
            </div>
          </div>

          <div className="gallery-grid">
            {CLINIC_GALLERY.map((item) => (
              <div key={item.title} className="gallery-card">
                <SmartImage
                  src={item.image}
                  alt={item.title}
                  fallbackType="clinic"
                />
                <div className="gallery-overlay">
                  <h4>{item.title}</h4>
                  <span>{item.caption}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Patient Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-tag">Patient Stories</span>
              <h2 className="section-title">Trusted by Thousands of Families</h2>
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--amber-bg)',
                color: 'var(--amber-text)',
                border: '1px solid var(--amber-border)',
                padding: '6px 14px',
                borderRadius: '999px',
                fontWeight: 700,
                fontSize: '0.84rem',
              }}
            >
              <Sparkles size={15} /> 98% Patient Satisfaction
            </span>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map((item) => (
              <div key={item.name} className="testimonial-card">
                <div style={{ display: 'flex', gap: 3 }}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} size={16} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>
                <p className="testimonial-quote">“{item.quote}”</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">
                    {item.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                      {item.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
