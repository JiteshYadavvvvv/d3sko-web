'use client';

import { forwardRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, BookOpen, Github, Mail, Terminal } from 'lucide-react';
import { TACTILE_SPRING } from '../../lib/motion';
import type { ModuleId } from '../../types/workspace';

interface ContactPortraitSlideProps {
  onSelectModule: (id: ModuleId) => void;
}

export const ContactPortraitSlide = forwardRef<HTMLElement, ContactPortraitSlideProps>(
  function ContactPortraitSlide({ onSelectModule }, ref) {
    const [videoFailed, setVideoFailed] = useState(false);

    const scrollToTop = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
      <section
        ref={ref}
        className="relative grid min-h-[100dvh] w-full grid-cols-1 bg-[#000000] text-[#FFFFFF] lg:h-[100dvh] lg:grid-cols-2"
      >
        <div className="flex flex-col justify-between px-5 pt-28 pb-8 sm:px-8 lg:px-12 lg:pt-28 lg:pb-10 xl:px-16 2xl:px-24">
          <div className="my-auto max-w-lg py-10 lg:py-0">
            <h2 className="font-display text-[clamp(2.5rem,4.6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#FFFFFF]">
              <span className="block overflow-hidden pb-1">
                <span className="slide4-reveal block">Let&apos;s work</span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="slide4-reveal block">together</span>
              </span>
            </h2>

            <p className="slide4-reveal mt-6 max-w-md font-sans text-base leading-relaxed text-[#FFFFFF]/72 sm:text-lg">
              Always happy to talk design, study workflows, or collaborate on
              something new.
            </p>

            <div className="slide4-reveal mt-8">
              <motion.a
                href="mailto:hello@d3sko.app"
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                transition={TACTILE_SPRING}
                className="inline-block font-display text-2xl font-bold tracking-[-0.02em] text-[#FF5D00] transition-opacity hover:opacity-90 sm:text-3xl"
              >
                hello@d3sko.app
              </motion.a>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-[#FFFFFF]/65">
            <span>© d3sko 2026</span>
            <span>|</span>
            <button
              type="button"
              onClick={() => onSelectModule('about')}
              className="transition-colors hover:text-[#FFFFFF] focus:outline-none"
            >
              Privacy
            </button>
          </div>
        </div>

        <div className="relative min-h-[55vh] overflow-hidden bg-[#000000] lg:h-full">
          {!videoFailed ? (
            <video
              src="/videos/d3sko-coffee.mp4"
              poster="/images/d3sko-portrait.jpg"
              autoPlay
              loop
              muted
              playsInline
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <img
              src="/images/d3sko-portrait.jpg"
              alt="d3sko builder monochrome portrait"
              className="h-full w-full object-cover object-top"
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,#000000_100%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#000000] via-transparent to-[#000000]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000000]/55 via-transparent to-[#000000]/80"
          />

          <div className="absolute right-5 bottom-8 z-20 flex items-center gap-4 sm:right-8 lg:right-12 lg:bottom-10">
            {[
              { id: 'todos' as ModuleId, label: 'Tasks', Icon: Terminal },
              { id: 'notes' as ModuleId, label: 'Notes', Icon: BookOpen },
              { id: 'tools' as ModuleId, label: 'Tools', Icon: Github },
              { id: 'reminders' as ModuleId, label: 'Reminders', Icon: Mail },
            ].map(({ id, label, Icon }) => (
              <motion.button
                key={id}
                type="button"
                aria-label={label}
                onClick={() => onSelectModule(id)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.92 }}
                transition={TACTILE_SPRING}
                className="text-[#FFFFFF]/70 transition-colors hover:text-[#FFFFFF] focus:outline-none"
              >
                <Icon className="h-4 w-4 stroke-[1.75]" />
              </motion.button>
            ))}

            <motion.button
              type="button"
              aria-label="Scroll to top"
              onClick={scrollToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.92 }}
              transition={TACTILE_SPRING}
              className="ml-1 text-[#FFFFFF]/75 transition-colors hover:text-[#FF5D00] focus:outline-none"
            >
              <ArrowUp className="h-4 w-4 stroke-[1.75]" />
            </motion.button>
          </div>
        </div>
      </section>
    );
  },
);
