export default function BrandMark({ size = 30, notch = "#0E2F33" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="5" width="30" height="22" rx="6" fill="#FFB627" />
      <circle cx="1" cy="16" r="4" fill={notch} />
      <circle cx="31" cy="16" r="4" fill={notch} />
      <path d="M10 16h12" stroke="#0E2F33" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0.1 5.6" />
    </svg>
  );
}
