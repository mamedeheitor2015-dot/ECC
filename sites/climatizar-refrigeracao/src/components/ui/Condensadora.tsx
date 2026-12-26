/** Unidade externa do ar-condicionado, com a hélice em movimento. */
export function Condensadora() {
  return (
    <svg viewBox="0 0 520 400" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="cx" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#c6dbe9" />
        </linearGradient>
      </defs>
      <rect x="70" y="352" width="70" height="30" rx="5" fill="#45608c" />
      <rect x="370" y="352" width="70" height="30" rx="5" fill="#45608c" />
      <rect x="20" y="20" width="480" height="338" rx="22" fill="url(#cx)" />
      <rect x="20" y="20" width="480" height="44" rx="22" fill="#fff" />
      <circle cx="196" cy="205" r="134" fill="#0b2c6b" />
      <g className="girar">
        <circle cx="196" cy="205" r="122" fill="none" />
        {[0, 120, 240].map(a => (
          <path key={a} transform={`rotate(${a} 196 205)`} d="M196 205C176 160 186 104 232 88c34 14 40 56 14 84-14 16-34 26-50 33Z" fill="#5f93d4" />
        ))}
        <circle cx="196" cy="205" r="24" fill="#b9d4ee" />
      </g>
      <g fill="none" stroke="#dcebf4" strokeWidth="4">
        {[44, 66, 88, 110, 132].map(r => (
          <circle key={r} cx="196" cy="205" r={r} />
        ))}
        <path d="M196 73v88M196 249v88M64 205h88M240 205h88" />
      </g>
      <g stroke="#8fabc2" strokeWidth="6" strokeLinecap="round">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M376 ${104 + i * 17}h92`} />
        ))}
      </g>
      <path d="M430 300h90M430 326h90" stroke="#ff6a55" strokeWidth="11" strokeLinecap="round" />
      <rect x="392" y="284" width="46" height="58" rx="6" fill="#45608c" />
    </svg>
  );
}
