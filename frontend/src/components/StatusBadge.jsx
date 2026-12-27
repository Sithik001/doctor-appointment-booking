import React from 'react';

export default function StatusBadge({ status }) {
  const normalized = (status || 'PENDING').toUpperCase();
  const classMap = {
    CONFIRMED: 'badge-confirmed',
    PENDING: 'badge-pending',
    COMPLETED: 'badge-completed',
    CANCELLED: 'badge-cancelled',
  };
  return (
    <span className={`badge ${classMap[normalized] || 'badge-pending'}`}>
      {normalized}
    </span>
  );
}
