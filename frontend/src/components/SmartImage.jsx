import React, { useState, useEffect } from 'react';
import { CLINIC_FALLBACK_SVG, DOCTOR_FALLBACK_SVG } from '../constants/healthcareData.js';

export default function SmartImage({
  src,
  alt,
  fallbackType = 'doctor',
  className = '',
  style = {},
}) {
  const fallback =
    fallbackType === 'clinic' ? CLINIC_FALLBACK_SVG : DOCTOR_FALLBACK_SVG;
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
    />
  );
}
