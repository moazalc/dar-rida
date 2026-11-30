"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** True in Arabic: sideways scenes run the other way. */
export const isRtl = () => document.documentElement.dir === "rtl";
