import React from "react";

interface LogoProps {
  className?: string;
  dotClassName?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-11 h-11", dotClassName }) => {
  return (
    <div className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-violet-900 shadow-lg shadow-indigo-500/30 overflow-hidden ${className}`}>
      {/* Space / Nebula background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-400/20 via-transparent to-transparent opacity-60"></div>
      <div className="absolute inset-0.5 rounded-[14px] bg-black/40 backdrop-blur-sm border border-white/10 z-0"></div>
      
      {/* Stars */}
      <div className="absolute top-2 left-2 w-0.5 h-0.5 rounded-full bg-white opacity-60"></div>
      <div className="absolute top-4 right-3 w-1 h-1 rounded-full bg-indigo-200 opacity-80 blur-[0.5px]"></div>
      <div className="absolute bottom-3 left-4 w-0.5 h-0.5 rounded-full bg-violet-200 opacity-50"></div>
      <div className="absolute bottom-2 right-2 w-0.5 h-0.5 rounded-full bg-white opacity-40"></div>

      {/* SVG Icon */}
      <svg 
        className="w-[75%] h-[75%] relative z-10" 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="clock-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c7d2fe" /> {/* indigo-200 */}
            <stop offset="100%" stopColor="#818cf8" /> {/* indigo-400 */}
          </linearGradient>
          <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" /> {/* violet-400 */}
            <stop offset="100%" stopColor="#3b82f6" /> {/* blue-500 */}
          </linearGradient>
          <filter id="glow-logo" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbit / Outer Clock Ring */}
        <circle cx="50" cy="50" r="36" stroke="url(#clock-grad)" strokeWidth="2.5" strokeDasharray="8 6" strokeOpacity="0.4" className="origin-center animate-[spin_30s_linear_infinite]"/>
        <circle cx="50" cy="50" r="28" stroke="url(#clock-grad)" strokeWidth="1" strokeOpacity="0.2" />

        {/* Orbiting Planet */}
        <circle cx="14" cy="50" r="3" fill="#a78bfa" filter="url(#glow-logo)" className="origin-center animate-[spin_10s_linear_infinite]" />

        {/* Center Clock Hands (Modern) */}
        <circle cx="50" cy="50" r="4" fill="url(#accent-grad)" filter="url(#glow-logo)" />
        
        {/* Hour Hand */}
        <line x1="50" y1="50" x2="62" y2="38" stroke="url(#accent-grad)" strokeWidth="4" strokeLinecap="round" filter="url(#glow-logo)" />
        
        {/* Minute Hand */}
        <line x1="50" y1="50" x2="35" y2="25" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" filter="url(#glow-logo)" />
        
      </svg>

      {/* External notification dot if provided */}
      {dotClassName && (
        <span className={`absolute -top-1 -end-1 w-3.5 h-3.5 rounded-full bg-violet-400 border-2 border-indigo-950 ${dotClassName}`}></span>
      )}
    </div>
  );
};
