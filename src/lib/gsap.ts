import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const EDITORIAL_EASE = 'power4.out';
export const EDITORIAL_IN_OUT = 'power3.inOut';

export { gsap, ScrollTrigger };
