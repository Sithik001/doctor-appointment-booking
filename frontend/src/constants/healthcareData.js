// Verified Unsplash stock photography & fallback SVGs for CareBridge Health

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80';

export const DEPARTMENTS = [
  {
    name: 'Cardiology',
    subtitle: 'Heart & Vascular',
    image:
      'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Dermatology',
    subtitle: 'Skin & Aesthetics',
    image:
      'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Pediatrics',
    subtitle: 'Child & Family',
    image:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Orthopedics',
    subtitle: 'Joint & Sports Care',
    image:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Neurology',
    subtitle: 'Brain & Spine',
    image:
      'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'General Medicine',
    subtitle: 'Primary Healthcare',
    image:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=700&q=80',
  },
];

export const CLINIC_GALLERY = [
  {
    title: 'Modern Reception & Lounge',
    caption: 'Calm, welcoming check-in experience designed around patient comfort.',
    image:
      'https://images.unsplash.com/photo-1519494140681-8b17d830a3e9?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Advanced Diagnostic Suites',
    caption: 'Rapid lab analysis, digital imaging, and preventive screening rooms.',
    image:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Private Recovery Rooms',
    caption: 'Sunlit, spotless clinical suites staffed by caring specialists.',
    image:
      'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Surgical & Cardiac Pavilion',
    caption: 'State-of-the-art sterile suites with real-time patient monitoring.',
    image:
      'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Digital Consultation Hubs',
    caption: 'Seamless EHR coordination and unhurried specialist appointments.',
    image:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Flagship Hospital Campus',
    caption: 'Conveniently located across downtown with accessible parking.',
    image:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Rachel Simmons',
    role: 'Cardiology Patient',
    rating: 5,
    quote:
      'Booking with Dr. Sarah Mitchell took less than two minutes. I could see exact open time slots, add my symptoms ahead of time, and received instant confirmation.',
  },
  {
    name: 'Daniel Morales',
    role: 'Parent • Pediatrics',
    rating: 5,
    quote:
      'When my son needed a weekend visit, filtering by Availability Today led us straight to Dr. Priya Sharma. The clinic environment was warm, spotless, and reassuring.',
  },
  {
    name: 'Maya Patel',
    role: 'Dermatology Patient',
    rating: 5,
    quote:
      'Rescheduling my appointment was effortless when a work trip came up. CareBridge feels miles ahead of old phone-based hospital booking systems.',
  },
];

export const WEEK_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const DOCTOR_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" fill="none">
      <rect width="400" height="320" fill="#E6F7F5"/>
      <circle cx="200" cy="118" r="52" fill="#0D9488" fill-opacity="0.22"/>
      <circle cx="200" cy="114" r="34" fill="#0D9488"/>
      <path d="M110 282C110 226 150 188 200 188C250 188 290 226 290 282" fill="#0D9488" fill-opacity="0.88"/>
      <path d="M188 214H212V238H236V262H212V286H188V262H164V238H188V214Z" fill="#FFFFFF" fill-opacity="0.92"/>
    </svg>`
  );

export const CLINIC_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360" fill="none">
      <rect width="600" height="360" fill="#EDF2F7"/>
      <rect x="170" y="95" width="260" height="190" rx="18" fill="#0D9488" fill-opacity="0.16" stroke="#0D9488" stroke-width="4"/>
      <path d="M286 146H314V176H344V204H314V234H286V204H256V176H286V146Z" fill="#0D9488"/>
      <rect x="205" y="254" width="190" height="12" rx="6" fill="#0D9488" fill-opacity="0.3"/>
    </svg>`
  );
