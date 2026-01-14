export default function ScooterIcon({ className = "", size = 28 }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Electric Scooter Icon */}
      <circle cx="6" cy="19" r="2" stroke="#0f1724" strokeWidth="1.5" fill="none" />
      <circle cx="18" cy="19" r="2" stroke="#0f1724" strokeWidth="1.5" fill="none" />
      <path d="M12 6h2l2 8h-3" stroke="#0f1724" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 19l4-5 4 5" stroke="#0f1724" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="4.5" r="1.5" fill="#0f1724" />
      <path d="M6 19h12" stroke="#0f1724" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
