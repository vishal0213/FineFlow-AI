export default function FinFlowLogo({ size = 32, showText = true, subtitle = "" }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FinFlow AI Logo"
      >
        <defs>
          <linearGradient id="finflowFGrad" x1="25" y1="20" x2="85" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F2942" />
          </linearGradient>
          <linearGradient id="finflowWaveGrad" x1="20" y1="65" x2="105" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="35%" stopColor="#3B82F6" />
            <stop offset="75%" stopColor="#EED8B8" />
            <stop offset="100%" stopColor="#FFEED2" />
          </linearGradient>
          <filter id="finflowGlow" x="-10%" y="-10%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <path
          d="M48 93V32C48 24 55 18 64 18H86C90 18 92 20 92 24C92 28 88 32 82 32H64C61 32 60 33 60 36V50H82C87 50 87 56 82 56H60V82C60 88 56 93 48 93Z"
          fill="url(#finflowFGrad)"
        />
        <path
          d="M48 93C44 93 41 90 41 85V48C41 40 48 32 56 32H60"
          stroke="#2563EB"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M26 65C38 52 50 63 60 62C72 61 84 45 96 35"
          stroke="url(#finflowWaveGrad)"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M90 31L101 32L99 43"
          stroke="url(#finflowWaveGrad)"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M98 52C98 52 100 55 103 55C100 55 98 58 98 58C98 58 96 55 93 55C96 55 98 52 98 52Z"
          fill="#FFEED2"
          filter="url(#finflowGlow)"
        />
        <path
          d="M106 43C106 43 107.5 45 109.5 45C107.5 45 106 47 106 47C106 47 104.5 45 102.5 45C104.5 45 106 43 106 43Z"
          fill="#EED8B8"
        />
      </svg>

      {showText && (
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
          <span style={{ fontWeight: 700, fontSize: "1.05rem" }}>
            FinFlow <span style={{ color: "#38BDF8" }}>AI</span>
          </span>
          {subtitle && (
            <span style={{ fontSize: "0.7rem", opacity: 0.75, letterSpacing: "0.04em" }}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}