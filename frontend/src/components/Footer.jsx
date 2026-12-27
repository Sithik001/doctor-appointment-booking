import React from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Footer() {
  const { user } = useAuth();
  const isAllowedAdmin =
    user?.role === 'ADMIN' &&
    user?.email?.toLowerCase() === 'sithikraj001@gmail.com';
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ color: '#FFFFFF', marginBottom: 14 }}>
              <span className="brand-mark">
                <Stethoscope size={20} strokeWidth={2.4} />
              </span>
              <span>
                Care<span style={{ color: '#5EEAD4' }}>Bridge</span> Health
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.65, maxWidth: 320 }}>
              Connecting patients with verified specialists through real-time
              scheduling, transparent fees, and compassionate modern clinics.
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 14,
                fontSize: '0.8rem',
                color: '#5EEAD4',
                fontWeight: 600,
              }}
            >
              <ShieldCheck size={16} /> HIPAA-Mindful Scheduling Experience
            </div>
          </div>

          <div>
            <h4>Navigation</h4>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/doctors">Find a Doctor</Link>
              <Link to="/appointments">My Appointments</Link>
              {isAllowedAdmin && <Link to="/admin">Admin Portal</Link>}
            </div>
          </div>

          <div>
            <h4>Departments</h4>
            <div className="footer-links">
              <Link to="/doctors?specialization=Cardiology">Cardiology</Link>
              <Link to="/doctors?specialization=Dermatology">Dermatology</Link>
              <Link to="/doctors?specialization=Pediatrics">Pediatrics</Link>
              <Link to="/doctors?specialization=Orthopedics">Orthopedics</Link>
              <Link to="/doctors?specialization=Neurology">Neurology</Link>
            </div>
          </div>

          <div>
            <h4>Contact & Hours</h4>
            <div className="footer-links">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Phone size={14} color="#5EEAD4" /> +1 (555) 200-8840
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Mail size={14} color="#5EEAD4" /> care@carebridge.health
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={14} color="#5EEAD4" /> 55 Central Plaza, Downtown
              </span>
              <span style={{ marginTop: 4, fontSize: '0.82rem', color: '#94A3B8' }}>
                Mon – Sun: 8:00 AM – 8:00 PM
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CareBridge Health. All rights reserved.</span>
          <span>Spring Boot • MySQL • React Vite</span>
        </div>
      </div>
    </footer>
  );
}
