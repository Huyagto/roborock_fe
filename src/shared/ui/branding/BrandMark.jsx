export default function BrandMark({ className = "", decorative = true }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : "RoboPremium"}
      focusable="false"
    >
      <circle cx="32" cy="32" r="30" fill="#ef0a33" />
      <path
        d="M18 20h28L18 44h28L35.5 32"
        fill="none"
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
      />
    </svg>
  );
}
