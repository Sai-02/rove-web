import { MousePointer2, Sparkles } from "lucide-react";
export function Art() {
  return (
    <div aria-hidden="true" className="art">
      <div className="photo float">
        <svg viewBox="0 0 180 142">
          <defs>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor="#6396ff" />
              <stop offset="1" stopColor="#e4eaff" />
            </linearGradient>
          </defs>
          <rect fill="url(#sky)" width="180" height="142" />
          <circle fill="#fff3c3" cx="50" cy="40" r="18" />
          <path fill="#809dfb" d="M0 90L65 53L155 129H0Z" />
          <path fill="#4e62ce" d="M0 129L122 40L180 93V142H0" />
          <path fill="#eef4ff" d="M88 65L122 40L147 63L121 55L111 62L112 56Z" />
          <path fill="#273688" d="M0 90Q67 93 124 142H0Z" />
          <path fill="#363fac" d="M37 142Q108 100 180 94V142" />
        </svg>
        <b>PNG</b>
      </div>
      <div className="vector float">
        <div className="bird" />
        <i />
        <i />
        <i />
        <i />
        <MousePointer2 size={48} fill="#8753fc" stroke="white" />
        <b>SVG</b>
      </div>
      <div className="paper float">
        <div>JPG</div>
      </div>
      <div className="flower float checks">
        <svg viewBox="0 0 160 160">
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              cx="80"
              cy="47"
              rx="12"
              ry="34"
              fill={i % 2 ? "#ff863a" : "#ffac37"}
              transform={"rotate(" + i * 30 + " 80 80)"}
            />
          ))}
          <circle cx="80" cy="80" r="24" fill="#763116" />
          <circle cx="80" cy="80" r="18" fill="#9b471b" />
        </svg>
        <Sparkles size={46} />
      </div>
    </div>
  );
}
