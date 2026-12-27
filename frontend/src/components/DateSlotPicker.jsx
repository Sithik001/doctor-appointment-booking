import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, CalendarX2 } from 'lucide-react';
import { api } from '../services/api.js';

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function formatISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextAvailableDate(availableDays = '') {
  const allowed = availableDays
    .split(',')
    .map((d) => d.trim().toUpperCase())
    .filter(Boolean);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  for (let i = 0; i < 30; i++) {
    const candidate = new Date(start);
    candidate.setDate(start.getDate() + i);
    const code = DAY_NAMES[candidate.getDay()];
    if (allowed.length === 0 || allowed.includes(code)) {
      return formatISO(candidate);
    }
  }
  return formatISO(start);
}

export default function DateSlotPicker({
  doctor,
  selectedDate,
  onDateChange,
  selectedSlot,
  onSlotChange,
  refreshKey = 0,
}) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const todayISO = useMemo(() => formatISO(today), [today]);

  const initialMonth = useMemo(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split('-').map(Number);
      return new Date(y, m - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  }, [selectedDate, today]);

  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [slotsData, setSlotsData] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState('');

  const availableDaySet = useMemo(() => {
    return new Set(
      (doctor?.availableDays || '')
        .split(',')
        .map((d) => d.trim().toUpperCase())
        .filter(Boolean)
    );
  }, [doctor]);

  useEffect(() => {
    if (!doctor?.id || !selectedDate) return;
    let active = true;
    setLoadingSlots(true);
    setSlotError('');
    api
      .getDoctorSlots(doctor.id, selectedDate)
      .then((res) => {
        if (!active) return;
        setSlotsData(res);
        // Clear selection if chosen slot is no longer available
        if (selectedSlot) {
          const found = res.slots.find((s) => s.timeSlot === selectedSlot);
          if (!found || !found.available) {
            onSlotChange('');
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setSlotError(err.message);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [doctor?.id, selectedDate, refreshKey]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const cells = [];
  for (let i = 0; i < firstDayWeekday; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(year, month, d));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <div
          style={{
            fontSize: '0.84rem',
            fontWeight: 700,
            color: 'var(--navy-900)',
            marginBottom: 8,
          }}
        >
          1. Select Appointment Date
        </div>
        <div className="calendar-box">
          <div className="calendar-header">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Previous month"
              onClick={() => setViewMonth(new Date(year, month - 1, 1))}
            >
              <ChevronLeft size={18} />
            </button>
            <strong>{monthLabel}</strong>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              aria-label="Next month"
              onClick={() => setViewMonth(new Date(year, month + 1, 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="calendar-weekdays">
            {DAY_NAMES.map((dn) => (
              <span key={dn}>{dn.slice(0, 2)}</span>
            ))}
          </div>
          <div className="calendar-days">
            {cells.map((dateObj, idx) => {
              if (!dateObj) {
                return <div key={`empty-${idx}`} className="cal-day empty" />;
              }
              const iso = formatISO(dateObj);
              const isPast = dateObj < today;
              const code = DAY_NAMES[dateObj.getDay()];
              const isWorkingDay =
                availableDaySet.size === 0 || availableDaySet.has(code);
              const disabled = isPast || !isWorkingDay;
              const isSelected = iso === selectedDate;
              const isToday = iso === todayISO;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  title={
                    isPast
                      ? 'Past date'
                      : !isWorkingDay
                      ? 'Doctor unavailable on this day'
                      : iso
                  }
                  className={`cal-day ${isSelected ? 'selected' : ''} ${
                    isToday ? 'today' : ''
                  } ${disabled ? 'unavailable' : ''}`}
                  onClick={() => {
                    onDateChange(iso);
                    onSlotChange('');
                  }}
                >
                  {dateObj.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.84rem',
            fontWeight: 700,
            color: 'var(--navy-900)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Clock size={15} color="var(--teal-600)" />
            2. Choose Time Slot
          </span>
          {selectedDate && (
            <span style={{ color: 'var(--teal-700)', fontWeight: 600 }}>
              {selectedDate}
            </span>
          )}
        </div>

        <div className="slots-legend">
          <span className="legend-item">
            <span className="legend-swatch avail" /> Available
          </span>
          <span className="legend-item">
            <span className="legend-swatch sel" /> Selected
          </span>
          <span className="legend-item">
            <span className="legend-swatch booked" /> Booked
          </span>
        </div>

        {loadingSlots ? (
          <div className="slots-grid">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 40 }} />
            ))}
          </div>
        ) : slotError ? (
          <div
            style={{
              padding: 14,
              borderRadius: 10,
              background: 'var(--rose-bg)',
              color: 'var(--rose-text)',
              fontSize: '0.84rem',
            }}
          >
            {slotError}
          </div>
        ) : slotsData && !slotsData.dayAvailable ? (
          <div
            style={{
              padding: 20,
              borderRadius: 12,
              background: 'var(--slate-100)',
              textAlign: 'center',
              color: 'var(--slate-600)',
              fontSize: '0.86rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <CalendarX2 size={22} color="var(--slate-400)" />
            <span>
              Doctor is not available on {slotsData.dayOfWeek}. Please select a
              highlighted date.
            </span>
          </div>
        ) : (
          <div className="slots-grid">
            {(slotsData?.slots || []).map((slot) => {
              const isSel = selectedSlot === slot.timeSlot;
              const cls = slot.booked
                ? 'booked'
                : isSel
                ? 'selected'
                : 'available';
              return (
                <button
                  key={slot.timeSlot}
                  type="button"
                  disabled={!slot.available}
                  className={`slot-btn ${cls}`}
                  onClick={() => onSlotChange(slot.timeSlot)}
                >
                  {slot.timeSlot}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
