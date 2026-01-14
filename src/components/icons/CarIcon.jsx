export default function CarIcon({ className = "", size = 28 }) {
  return (
    <svg
      className={className}
      width={size}
      height={Math.round(size * 0.6)}
      viewBox="0 0 24 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M1 9h2l1.5-3h11L20 9h1" stroke="#0f1724" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6.5" cy="11" r="1.3" fill="#0f1724" />
      <circle cx="17.5" cy="11" r="1.3" fill="#0f1724" />
    </svg>
  );
}
