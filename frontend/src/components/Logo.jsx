// graduation cap + coin mark with the UniEarn wordmark
function Logo({ size = 28 }) {
  return (
    <span className="logo" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <svg width={size * 1.3} height={size * 1.3} viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="20,4 38,13 20,22 2,13" fill="#d4a72c" />
        <path d="M9 17v7c0 3 5 6 11 6s11-3 11-6v-7l-11 5.5z" fill="#b98f1c" />
        <circle cx="20" cy="27" r="8" fill="#d4a72c" stroke="#111a40" strokeWidth="1.5" />
        <text
          x="20"
          y="31"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#111a40"
          fontFamily="Inter, sans-serif"
        >
          $
        </text>
      </svg>
      <span style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: size * 0.8, color: '#fff' }}>
        Uni<span style={{ color: '#d4a72c' }}>Earn</span>
      </span>
    </span>
  )
}

export default Logo
