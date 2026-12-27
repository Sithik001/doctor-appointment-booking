import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Stethoscope } from 'lucide-react';
import DoctorCard from '../components/DoctorCard.jsx';
import DoctorCardSkeleton from '../components/DoctorCardSkeleton.jsx';
import { api } from '../services/api.js';

export default function DoctorsDirectoryPage({ onQuickBook }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [specialization, setSpecialization] = useState(
    searchParams.get('specialization') || 'ALL'
  );
  const [availableToday, setAvailableToday] = useState(false);
  const [maxFee, setMaxFee] = useState(300);
  const [sortBy, setSortBy] = useState('rating');

  const [specializations, setSpecializations] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 260);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    api
      .getSpecializations()
      .then((res) => setSpecializations(Array.isArray(res) ? res : []))
      .catch(() => {});
  }, []);

  const fetchDoctors = () => {
    setLoading(true);
    setError('');
    api
      .getDoctors({
        search: debouncedSearch,
        specialization,
        maxFee,
        availableToday: availableToday ? 'true' : undefined,
        sortBy,
      })
      .then((res) => setDoctors(Array.isArray(res) ? res : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDoctors();
    const next = new URLSearchParams();
    if (debouncedSearch.trim()) next.set('search', debouncedSearch.trim());
    if (specialization !== 'ALL') next.set('specialization', specialization);
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, specialization, maxFee, availableToday, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setSpecialization('ALL');
    setAvailableToday(false);
    setMaxFee(300);
    setSortBy('rating');
  };

  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-header">
          <h1>Find Your Doctor</h1>
          <p>
            Filter verified specialists by department, live availability, and
            consultation fee.
          </p>
        </div>

        <div className="directory-layout">
          {/* Multi-filter Sidebar */}
          <aside className="filter-sidebar">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  fontWeight: 800,
                  fontSize: '0.96rem',
                }}
              >
                <SlidersHorizontal size={16} color="var(--teal-600)" />
                Filters
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetFilters}
                style={{ padding: '4px 8px', fontSize: '0.78rem' }}
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>

            <div className="filter-group">
              <div className="filter-label">Specialization</div>
              <div className="chip-list">
                <button
                  type="button"
                  className={`filter-chip ${
                    specialization === 'ALL' ? 'active' : ''
                  }`}
                  onClick={() => setSpecialization('ALL')}
                >
                  All
                </button>
                {specializations.map((spec) => (
                  <button
                    key={spec.name}
                    type="button"
                    className={`filter-chip ${
                      specialization === spec.name ? 'active' : ''
                    }`}
                    onClick={() => setSpecialization(spec.name)}
                  >
                    {spec.name} ({spec.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label
                className="toggle-row"
                onClick={() => setAvailableToday((v) => !v)}
              >
                <span>Available Today</span>
                <span className={`toggle-switch ${availableToday ? 'on' : ''}`}>
                  <span className="toggle-knob" />
                </span>
              </label>
              <p
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--slate-500)',
                  marginTop: 6,
                }}
              >
                Show only doctors holding clinic hours today.
              </p>
            </div>

            <div className="filter-group">
              <div className="filter-label">
                <span>Max Consultation Fee</span>
                <span style={{ color: 'var(--teal-700)' }}>${maxFee}</span>
              </div>
              <input
                type="range"
                min={50}
                max={300}
                step={5}
                value={maxFee}
                onChange={(e) => setMaxFee(Number(e.target.value))}
                className="range-slider"
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: 'var(--slate-500)',
                  marginTop: 4,
                }}
              >
                <span>$50</span>
                <span>$300</span>
              </div>
            </div>
          </aside>

          {/* Main Results */}
          <div>
            <div className="directory-toolbar">
              <div className="search-input-wrap">
                <Search size={17} />
                <input
                  type="text"
                  className="input input-with-icon"
                  placeholder="Live search by name, specialty, or clinic..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--slate-500)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {loading
                    ? 'Loading...'
                    : `${doctors.length} doctor${doctors.length === 1 ? '' : 's'}`}
                </span>
                <select
                  className="select"
                  style={{ width: 175 }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="rating">Highest Rated</option>
                  <option value="experience">Most Experienced</option>
                  <option value="fee_asc">Fee: Low to High</option>
                  <option value="fee_desc">Fee: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {error ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Stethoscope size={26} />
                </div>
                <h3>Could Not Load Doctors</h3>
                <p style={{ color: 'var(--slate-500)', maxWidth: 440 }}>
                  {error}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={fetchDoctors}
                >
                  Try Again
                </button>
              </div>
            ) : loading ? (
              <div className="doctors-grid">
                <DoctorCardSkeleton count={6} />
              </div>
            ) : doctors.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <Search size={26} />
                </div>
                <h3>No Doctors Match Your Filters</h3>
                <p style={{ color: 'var(--slate-500)', maxWidth: 420 }}>
                  Try broadening your search keyword, increasing the max fee
                  range, or turning off Available Today.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetFilters}
                >
                  <RotateCcw size={15} /> Reset All Filters
                </button>
              </div>
            ) : (
              <div className="doctors-grid">
                {doctors.map((doctor) => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={doctor}
                    onQuickBook={onQuickBook}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
