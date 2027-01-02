"use client";

import { createContext } from "react";

/** The variant whose tile is chosen on the card page; the add button starts its form on it. */
export const SelectedPrinting = createContext<number | undefined>(undefined);
