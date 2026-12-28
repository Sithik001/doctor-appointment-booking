import React, { useEffect, useState } from 'react';
import {
  Users,
  CalendarCheck,
  Clock,
  DollarSign,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Lock,
} from 'lucide-react';
import SmartImage from '../components/SmartImage.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { WEEK_DAYS } from '../constants/healthcareData.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const EMPTY_DOCTOR = {
  name: '',
  specialization: 'Cardiology',
  experienceYears: 5,
  fee: 150,
  rating: 4.8,
  clinicName: '',
  clinicAddress: '',
  photoUrl: '',
  clinicPhotoUrl: '',
  bio: '',
  availableDays: 'MON,TUE,WED,THU,FRI',
};

export default function AdminDashboardPage() {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const isAllowedAdmin =
    user?.role === 'ADMIN' &&
    user?.email?.toLowerCase() === 'sithikraj001@gmail.com';

  const [tab, setTab] = useState('bookings'); // 'bookings' | 'doctors'
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [doctorSearch, setDoctorSearch] = useState('');

  // Doctor modal
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR);
  const [savingDoctor, setSavingDoctor] = useState(false);

  // Delete doctor modal
  const [deleteDoctorTarget, setDeleteDoctorTarget] = useState(null);

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      api.getDashboardStats(),
      api.getAppointments({
        date: dateFilter || undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
      }),
      api.getDoctors({ search: doctorSearch || undefined, sortBy: 'name' }),
    ])
      .then(([s, appts, docs]) => {
        setStats(s);
        setAppointments(appts);
        setDoctors(docs);
      })
      .catch((err) => showToast(err.message, 'error', 'Dashboard Load Failed'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAllowedAdmin) {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [isAllowedAdmin, dateFilter, statusFilter, doctorSearch]);

  const handleStatusChange = async (apptId, newStatus) => {
    try {
      await api.updateAppointmentStatus(apptId, newStatus);
      showToast(`Appointment #${apptId} marked as ${newStatus}.`, 'success', 'Status Updated');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error', 'Update Failed');
    }
  };

  const openAddDoctor = () => {
    setEditingDoctor(null);
    setDoctorForm(EMPTY_DOCTOR);
    setDoctorModalOpen(true);
  };

  const openEditDoctor = (doc) => {
    setEditingDoctor(doc);
    setDoctorForm({
      name: doc.name || '',
      specialization: doc.specialization || 'General Medicine',
      experienceYears: doc.experienceYears ?? 5,
      fee: doc.fee ?? 120,
      rating: doc.rating ?? 4.8,
      clinicName: doc.clinicName || '',
      clinicAddress: doc.clinicAddress || '',
      photoUrl: doc.photoUrl || '',
      clinicPhotoUrl: doc.clinicPhotoUrl || '',
      bio: doc.bio || '',
      availableDays: doc.availableDays || 'MON,TUE,WED,THU,FRI',
    });
    setDoctorModalOpen(true);
  };

  const toggleDay = (day) => {
    const current = new Set(
      (doctorForm.availableDays || '')
        .split(',')
        .map((d) => d.trim().toUpperCase())
        .filter(Boolean)
    );
    if (current.has(day)) current.delete(day);
    else current.add(day);
    const ordered = WEEK_DAYS.filter((d) => current.has(d));
    setDoctorForm({ ...doctorForm, availableDays: ordered.join(',') });
  };

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    if (!doctorForm.availableDays) {
      showToast('Select at least one available day.', 'warning', 'Validation');
      return;
    }
    setSavingDoctor(true);
    try {
      const payload = {
        ...doctorForm,
        experienceYears: Number(doctorForm.experienceYears),
        fee: Number(doctorForm.fee),
        rating: Number(doctorForm.rating),
      };
      if (editingDoctor) {
        await api.updateDoctor(editingDoctor.id, payload);
        showToast(`Updated profile for ${payload.name}.`, 'success', 'Doctor Updated');
      } else {
        await api.createDoctor(payload);
        showToast(`Added ${payload.name} to directory.`, 'success', 'Doctor Added');
      }
      setDoctorModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error', 'Save Failed');
    } finally {
      setSavingDoctor(false);
    }
  };

  const handleDeleteDoctor = async () => {
    if (!deleteDoctorTarget) return;
    try {
      await api.deleteDoctor(deleteDoctorTarget.id);
      showToast(`Removed ${deleteDoctorTarget.name}.`, 'info', 'Doctor Removed');
      setDeleteDoctorTarget(null);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error', 'Delete Failed');
    }
  };

  const activeDaySet = new Set(
    (doctorForm.availableDays || '')
      .split(',')
      .map((d) => d.trim().toUpperCase())
  );

  if (!isAllowedAdmin) {
    return (
      <div className="page-shell">
        <div className="container">
          <div className="empty-state" style={{ marginTop: 40 }}>
            <div className="empty-icon">
              <Lock size={26} />
            </div>
            <h3>Admin Access Restricted</h3>
            <p style={{ color: 'var(--slate-500)', maxWidth: 420 }}>
              This portal is restricted to the authorized administrator account.
              Please sign in with the admin account to continue.
            </p>
            <button type="button" className="btn btn-primary" onClick={openAuthModal}>
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            <h1>Admin & Doctor Portal</h1>
            <p>
              Manage daily bookings, update appointment statuses, and maintain
              specialist profiles.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openAddDoctor}
          >
            <Plus size={17} /> Add New Doctor
          </button>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--teal-50)', color: 'var(--teal-600)' }}
            >
              <Users size={22} />
            </div>
            <div>
              <div className="kpi-value">{stats?.totalDoctors ?? '—'}</div>
              <div className="kpi-label">Active Doctors</div>
            </div>
          </div>

          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--emerald-bg)', color: 'var(--emerald-text)' }}
            >
              <CalendarCheck size={22} />
            </div>
            <div>
              <div className="kpi-value">{stats?.todayBookings ?? '—'}</div>
              <div className="kpi-label">Today’s Bookings</div>
            </div>
          </div>

          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--amber-bg)', color: 'var(--amber-text)' }}
            >
              <Clock size={22} />
            </div>
            <div>
              <div className="kpi-value">{stats?.pendingCount ?? '—'}</div>
              <div className="kpi-label">Pending Approval</div>
            </div>
          </div>

          <div className="kpi-card">
            <div
              className="kpi-icon"
              style={{ background: 'var(--blue-bg)', color: 'var(--blue-text)' }}
            >
              <DollarSign size={22} />
            </div>
            <div>
              <div className="kpi-value">
                ${Number(stats?.totalRevenue || 0).toLocaleString()}
              </div>
              <div className="kpi-label">Confirmed Revenue</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'bookings' ? 'active' : ''}`}
            onClick={() => setTab('bookings')}
          >
            Bookings Management
            <span className="tab-count">{appointments.length}</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'doctors' ? 'active' : ''}`}
            onClick={() => setTab('doctors')}
          >
            Doctors Directory
            <span className="tab-count">{doctors.length}</span>
          </button>
        </div>

        {tab === 'bookings' ? (
          <>
            <div className="directory-toolbar">
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="date"
                  className="input"
                  style={{ width: 180 }}
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                />
                <select
                  className="select"
                  style={{ width: 170 }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                {(dateFilter || statusFilter !== 'ALL') && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setDateFilter('');
                      setStatusFilter('ALL');
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--slate-500)' }}>
                {loading ? 'Loading...' : `${appointments.length} appointments`}
              </span>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date & Slot</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        style={{
                          textAlign: 'center',
                          padding: 36,
                          color: 'var(--slate-500)',
                        }}
                      >
                        No bookings match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    appointments.map((a) => (
                      <tr key={a.id}>
                        <td style={{ fontWeight: 600, color: 'var(--slate-500)' }}>
                          #{a.id}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{a.patient?.name}</div>
                          <div
                            style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}
                          >
                            {a.patient?.email}
                          </div>
                          {a.patient?.phone && (
                            <div
                              style={{ fontSize: '0.78rem', color: 'var(--teal-700)', fontWeight: 500 }}
                            >
                              {a.patient.phone}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="table-doctor-cell">
                            <SmartImage
                              src={a.doctor?.photoUrl}
                              alt={a.doctor?.name}
                              className="table-thumb"
                            />
                            <div>
                              <div style={{ fontWeight: 600 }}>
                                {a.doctor?.name}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.78rem',
                                  color: 'var(--teal-700)',
                                }}
                              >
                                {a.doctor?.specialization}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {a.appointmentDate}
                          </div>
                          <div
                            style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}
                          >
                            {a.timeSlot}
                          </div>
                        </td>
                        <td style={{ fontWeight: 700 }}>
                          ${Number(a.doctor?.fee || 0).toFixed(0)}
                        </td>
                        <td>
                          <StatusBadge status={a.status} />
                        </td>
                        <td>
                          <select
                            className="select"
                            style={{ width: 145, padding: '6px 10px', fontSize: '0.82rem' }}
                            value={a.status}
                            onChange={(e) =>
                              handleStatusChange(a.id, e.target.value)
                            }
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="directory-toolbar">
              <div className="search-input-wrap" style={{ maxWidth: 380 }}>
                <Search size={17} />
                <input
                  type="text"
                  className="input input-with-icon"
                  placeholder="Search doctors..."
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                />
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--slate-500)' }}>
                {doctors.length} specialists listed
              </span>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialty</th>
                    <th>Clinic</th>
                    <th>Experience</th>
                    <th>Fee</th>
                    <th>Available Days</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div className="table-doctor-cell">
                          <SmartImage
                            src={doc.photoUrl}
                            alt={doc.name}
                            className="table-thumb"
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{doc.name}</div>
                            <div
                              style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}
                            >
                              ★ {Number(doc.rating).toFixed(1)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="spec-chip" style={{ marginBottom: 0 }}>
                          {doc.specialization}
                        </span>
                      </td>
                      <td>{doc.clinicName}</td>
                      <td>{doc.experienceYears} yrs</td>
                      <td style={{ fontWeight: 700 }}>
                        ${Number(doc.fee).toFixed(0)}
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--slate-600)' }}>
                        {doc.availableDays}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-icon"
                            title="Edit doctor"
                            onClick={() => openEditDoctor(doc)}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-icon"
                            title="Delete doctor"
                            onClick={() => setDeleteDoctorTarget(doc)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Doctor Modal */}
      {doctorModalOpen && (
        <div
          className="overlay-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDoctorModalOpen(false);
          }}
        >
          <div className="modal-panel wide">
            <div className="panel-header">
              <h3>{editingDoctor ? 'Edit Doctor Profile' : 'Add New Doctor'}</h3>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setDoctorModalOpen(false)}
              >
                <X size={19} />
              </button>
            </div>
            <form onSubmit={handleSaveDoctor}>
              <div className="panel-body">
                <div className="form-grid">
                  <div className="form-field">
                    <label>Full Name *</label>
                    <input
                      className="input"
                      required
                      placeholder="Dr. Sophia Adams"
                      value={doctorForm.name}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Specialization *</label>
                    <select
                      className="select"
                      value={doctorForm.specialization}
                      onChange={(e) =>
                        setDoctorForm({
                          ...doctorForm,
                          specialization: e.target.value,
                        })
                      }
                    >
                      <option>Cardiology</option>
                      <option>Dermatology</option>
                      <option>Pediatrics</option>
                      <option>Orthopedics</option>
                      <option>Neurology</option>
                      <option>General Medicine</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Experience (Years) *</label>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      className="input"
                      required
                      value={doctorForm.experienceYears}
                      onChange={(e) =>
                        setDoctorForm({
                          ...doctorForm,
                          experienceYears: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Consultation Fee ($) *</label>
                    <input
                      type="number"
                      min={1}
                      step="0.01"
                      className="input"
                      required
                      value={doctorForm.fee}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, fee: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Clinic Name *</label>
                    <input
                      className="input"
                      required
                      placeholder="CareBridge Heart Suite"
                      value={doctorForm.clinicName}
                      onChange={(e) =>
                        setDoctorForm({
                          ...doctorForm,
                          clinicName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Clinic Address *</label>
                    <input
                      className="input"
                      required
                      placeholder="100 Main St, Suite 200"
                      value={doctorForm.clinicAddress}
                      onChange={(e) =>
                        setDoctorForm({
                          ...doctorForm,
                          clinicAddress: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Portrait Photo URL</label>
                    <input
                      className="input"
                      placeholder="https://images.unsplash.com/..."
                      value={doctorForm.photoUrl}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, photoUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label>Clinic Photo URL</label>
                    <input
                      className="input"
                      placeholder="https://images.unsplash.com/..."
                      value={doctorForm.clinicPhotoUrl}
                      onChange={(e) =>
                        setDoctorForm({
                          ...doctorForm,
                          clinicPhotoUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-field full">
                    <label>Available Days *</label>
                    <div className="chip-list">
                      {WEEK_DAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          className={`filter-chip ${
                            activeDaySet.has(day) ? 'active' : ''
                          }`}
                          onClick={() => toggleDay(day)}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-field full">
                    <label>Bio</label>
                    <textarea
                      className="textarea"
                      placeholder="Brief clinical background and specialties..."
                      value={doctorForm.bio}
                      onChange={(e) =>
                        setDoctorForm({ ...doctorForm, bio: e.target.value })
                      }
                    />
                  </div>

                  {doctorForm.photoUrl && (
                    <div className="form-field full">
                      <label>Photo Preview</label>
                      <SmartImage
                        src={doctorForm.photoUrl}
                        alt="Preview"
                        style={{
                          width: 96,
                          height: 96,
                          borderRadius: 12,
                          objectFit: 'cover',
                          objectPosition: 'center top',
                          border: '1px solid var(--slate-200)',
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="panel-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDoctorModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingDoctor}
                >
                  {savingDoctor
                    ? 'Saving...'
                    : editingDoctor
                    ? 'Save Changes'
                    : 'Create Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Doctor Confirmation */}
      {deleteDoctorTarget && (
        <div
          className="overlay-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteDoctorTarget(null);
          }}
        >
          <div className="modal-panel" style={{ maxWidth: 420 }}>
            <div className="panel-header">
              <h3>Remove Doctor?</h3>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setDeleteDoctorTarget(null)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="panel-body">
              <p style={{ color: 'var(--slate-600)' }}>
                Permanently remove <strong>{deleteDoctorTarget.name}</strong> from
                the directory?
              </p>
            </div>
            <div className="panel-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteDoctorTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDeleteDoctor}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
