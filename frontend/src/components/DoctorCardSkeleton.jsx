import React from 'react';

export default function DoctorCardSkeleton({ count = 6 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="doctor-card" aria-hidden="true">
          <div className="skeleton" style={{ aspectRatio: '4 / 3.1', borderRadius: 0 }} />
          <div className="doctor-body" style={{ gap: 10 }}>
            <div className="skeleton" style={{ height: 22, width: '38%' }} />
            <div className="skeleton" style={{ height: 20, width: '72%' }} />
            <div className="skeleton" style={{ height: 14, width: '60%' }} />
            <div className="skeleton" style={{ height: 14, width: '85%' }} />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 10,
                paddingTop: 12,
                borderTop: '1px solid #F1F5F9',
              }}
            >
              <div className="skeleton" style={{ height: 26, width: 64 }} />
              <div className="skeleton" style={{ height: 34, width: 112 }} />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
