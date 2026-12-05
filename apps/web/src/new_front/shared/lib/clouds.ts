import cloud1 from "../../assets/ui/cloud_1.png";
import cloud2 from "../../assets/ui/cloud_2.png";
import cloud4 from "../../assets/ui/cloud_4.png";

export type Cloud = {
  image: string;
  // Height of its path, in percent of the stage.
  topPercent: number;
  widthPx: number;
  // Time to cross the stage once, and how far into that crossing it is at load.
  durationS: number;
  startPercent: number;
};

// The clouds drifting over the stage. Slow and spread out, so that some are always in view.
export const CLOUDS: readonly Cloud[] = [
  { image: cloud1, topPercent: 2, widthPx: 760, durationS: 200, startPercent: 10 },
  { image: cloud2, topPercent: 42, widthPx: 860, durationS: 240, startPercent: 55 },
  { image: cloud4, topPercent: 70, widthPx: 700, durationS: 220, startPercent: 95 },
];
