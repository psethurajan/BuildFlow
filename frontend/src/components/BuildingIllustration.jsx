// A simple, original flat-style illustration (no external images used).
// Kept as plain SVG shapes so it's easy to explain and has zero external dependency.
const BuildingIllustration = () => {
  return (
    <svg viewBox="0 0 400 320" xmlns="http://www.w3.org/2000/svg" className="building-illustration">
      {/* sky */}
      <rect x="0" y="0" width="400" height="320" fill="none" />

      {/* ground */}
      <rect x="0" y="270" width="400" height="50" fill="#e2e8f0" />

      {/* back building */}
      <rect x="40" y="130" width="70" height="140" fill="#94a3b8" rx="4" />
      <rect x="55" y="150" width="14" height="14" fill="#f1f5f9" />
      <rect x="80" y="150" width="14" height="14" fill="#f1f5f9" />
      <rect x="55" y="180" width="14" height="14" fill="#f1f5f9" />
      <rect x="80" y="180" width="14" height="14" fill="#f1f5f9" />

      {/* main building under construction */}
      <rect x="140" y="90" width="140" height="180" fill="#475569" rx="4" />
      <rect x="155" y="110" width="20" height="20" fill="#f1f5f9" />
      <rect x="185" y="110" width="20" height="20" fill="#f1f5f9" />
      <rect x="215" y="110" width="20" height="20" fill="#f1f5f9" />
      <rect x="245" y="110" width="20" height="20" fill="#f1f5f9" />
      <rect x="155" y="145" width="20" height="20" fill="#f1f5f9" />
      <rect x="185" y="145" width="20" height="20" fill="#f1f5f9" />
      <rect x="215" y="145" width="20" height="20" fill="#f1f5f9" />
      <rect x="245" y="145" width="20" height="20" fill="#f1f5f9" />
      <rect x="155" y="180" width="20" height="20" fill="#f1f5f9" />
      <rect x="185" y="180" width="20" height="20" fill="#f1f5f9" />
      <rect x="215" y="180" width="20" height="20" fill="#f1f5f9" />
      <rect x="245" y="180" width="20" height="20" fill="#f1f5f9" />
      <rect x="195" y="230" width="30" height="40" fill="#334155" />

      {/* small building */}
      <rect x="300" y="170" width="60" height="100" fill="#ea580c" rx="4" />
      <rect x="312" y="188" width="14" height="14" fill="#f1f5f9" />
      <rect x="334" y="188" width="14" height="14" fill="#f1f5f9" />
      <rect x="312" y="212" width="14" height="14" fill="#f1f5f9" />
      <rect x="334" y="212" width="14" height="14" fill="#f1f5f9" />

      {/* crane */}
      <rect x="230" y="40" width="6" height="140" fill="#f59e0b" />
      <rect x="150" y="40" width="150" height="6" fill="#f59e0b" />
      <rect x="220" y="30" width="6" height="20" fill="#f59e0b" />
      <line x1="233" y1="46" x2="160" y2="90" stroke="#f59e0b" strokeWidth="3" />
      <rect x="155" y="88" width="10" height="10" fill="#b45309" />

      {/* crane counterweight */}
      <rect x="270" y="42" width="24" height="14" fill="#b45309" />
    </svg>
  );
};

export default BuildingIllustration;
