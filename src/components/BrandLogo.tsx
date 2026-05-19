interface BrandLogoProps {
  size?: number;
  className?: string;
  showWordmark?: boolean;
}

export function BrandLogo({
  size = 44,
  className = "",
  showWordmark = false,
}: BrandLogoProps) {
  const height = showWordmark ? Math.round(size * 0.42) : size;
  const width = showWordmark ? Math.round(size * 2.85) : size;

  if (showWordmark) {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="1099 Invoice Engine"
      >
        <title>1099 Invoice Engine</title>
        <rect x="0" y="2" width="24" height="24" rx="6" fill="#0f141f" stroke="#f59e0b" strokeWidth="1.5" />
        <path
          d="M6 9h12M6 13h9M6 17h11"
          stroke="#f1f5f9"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <rect x="14" y="14" width="8" height="8" rx="2" fill="#f59e0b" />
        <text x="16.2" y="20.2" fill="#0b0f19" fontSize="5.5" fontWeight="800" fontFamily="system-ui,sans-serif">
          99
        </text>
        <text x="30" y="19" fill="#f1f5f9" fontSize="13" fontWeight="800" fontFamily="system-ui,sans-serif">
          1099
        </text>
        <text x="62" y="19" fill="#94a3b8" fontSize="13" fontWeight="600" fontFamily="system-ui,sans-serif">
          Invoice Engine
        </text>
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="1099 Invoice Engine"
    >
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#0f141f" stroke="#f59e0b" strokeWidth="1.75" />
      <path
        d="M8 10h16M8 14.5h12M8 19h14"
        stroke="#f1f5f9"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="19" y="19" width="9" height="9" rx="2.25" fill="#f59e0b" />
      <text
        x="21.1"
        y="26.1"
        fill="#0b0f19"
        fontSize="6.25"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        99
      </text>
    </svg>
  );
}
