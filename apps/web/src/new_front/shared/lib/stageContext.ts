import { createContext } from "react";
import type { StageSize } from "../shared.types";

export const StageContext = createContext<StageSize | null>(null);
