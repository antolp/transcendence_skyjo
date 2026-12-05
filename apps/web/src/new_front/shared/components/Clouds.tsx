import { CLOUDS } from "../lib/clouds";
import { cssVars } from "../lib/cssVars";

// Clouds drifting slowly across the stage, behind everything. Decoration only.
export function Clouds() {
  return (
    <div className="nf-clouds" aria-hidden="true">
      {CLOUDS.map((cloud, index) => (
        <img
          key={index}
          className="nf-cloud"
          src={cloud.image}
          alt=""
          draggable={false}
          style={cssVars({
            "cloud-top": `${cloud.topPercent}%`,
            "cloud-width": `${cloud.widthPx}px`,
            "cloud-duration": `${cloud.durationS}s`,
            "cloud-delay": `${-(cloud.durationS * cloud.startPercent) / 100}s`,
          })}
        />
      ))}
    </div>
  );
}
