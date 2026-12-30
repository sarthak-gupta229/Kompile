import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/**
 * Initial branded loading overlay that reveals the home screen smoothly.
 */
export function PagePreloader({ onComplete }) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setVisible(false);
    }, 650);

    return () => clearTimeout(timer);
  }, [prefersReducedMotion, onComplete]);

  return (
    <AnimatePresence onExitComplete={() => onComplete?.()}>
      {visible && (
        <motion.div
          key="kompile-preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -14,
            filter: "blur(6px)",
            transition: { duration: 0.35, ease: EASE_OUT_EXPO },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 select-none"
          aria-label="Loading Kompile"
        >
          {/* Subtle ambient orange glow */}
          <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-orange-500/15 blur-3xl" />

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="relative flex flex-col items-center gap-5"
          >
            <div className="flex items-center gap-3">
              <motion.span
                animate={{ rotate: [0, 8, -4, 0] }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-500/50 bg-zinc-950 font-mono text-lg font-bold text-orange-500 shadow-[0_0_24px_rgba(249,115,22,0.35)]"
              >
                &lt;/&gt;
              </motion.span>
              <span className="text-3xl font-extrabold tracking-tight text-white">
                Kom<span className="text-orange-500">pile</span>
              </span>
            </div>

            {/* Progress track */}
            <div className="h-1 w-48 overflow-hidden rounded-full bg-zinc-800/90">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                className="h-full w-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300"
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12, duration: 0.3 }}
              className="font-mono text-xs tracking-widest text-zinc-400 uppercase"
            >
              Initializing workspace...
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Masked word-by-word text reveal for headings and hero copy.
 * Accepts `segments`: array of `{ text: string, className?: string }`.
 */
export function SplitTextReveal({
  segments,
  as: Tag = "h2",
  className = "",
  trigger = "inView",
  ready = true,
  delay = 0,
  stagger = 0.055,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <Tag className={className}>
        {segments.map((seg, i) => (
          <span key={i} className={seg.className}>
            {seg.text}
          </span>
        ))}
      </Tag>
    );
  }

  // Flatten segments into individual word tokens while preserving whitespace & segment classes
  const words = [];
  segments.forEach((seg, segIdx) => {
    const parts = seg.text.split(/(\s+)/);
    parts.forEach((part, partIdx) => {
      if (part.length === 0) return;
      if (/^\s+$/.test(part)) {
        words.push({
          key: `${segIdx}-${partIdx}-space`,
          isSpace: true,
          text: part,
        });
      } else {
        words.push({
          key: `${segIdx}-${partIdx}`,
          isSpace: false,
          text: part,
          className: seg.className || "",
        });
      }
    });
  });

  let wordIndex = 0;

  return (
    <Tag className={className}>
      {words.map((token) => {
        if (token.isSpace) {
          return <span key={token.key}>{token.text}</span>;
        }

        const currentDelay = delay + wordIndex * stagger;
        wordIndex += 1;

        const animationProps =
          trigger === "mount"
            ? {
                initial: { y: "105%", opacity: 0, filter: "blur(6px)" },
                animate: ready
                  ? { y: "0%", opacity: 1, filter: "blur(0px)" }
                  : { y: "105%", opacity: 0, filter: "blur(6px)" },
              }
            : {
                initial: { y: "105%", opacity: 0, filter: "blur(6px)" },
                whileInView: { y: "0%", opacity: 1, filter: "blur(0px)" },
                viewport: { once: true, amount: 0.35 },
              };

        return (
          <span
            key={token.key}
            className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
          >
            <motion.span
              {...animationProps}
              transition={{
                duration: 0.55,
                delay: currentDelay,
                ease: EASE_OUT_EXPO,
              }}
              className={`inline-block ${token.className}`}
            >
              {token.text}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

/**
 * Smooth fade-up + blur-to-crisp reveal for subtitles, CTAs, and sections.
 */
export function FadeUpReveal({
  children,
  className = "",
  trigger = "inView",
  ready = true,
  delay = 0,
  y = 20,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const animationProps =
    trigger === "mount"
      ? {
          initial: { opacity: 0, y, filter: "blur(4px)" },
          animate: ready
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y, filter: "blur(4px)" },
        }
      : {
          initial: { opacity: 0, y, filter: "blur(4px)" },
          whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
          viewport: { once: true, amount: 0.25 },
        };

  return (
    <motion.div
      {...animationProps}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Image wrapper with a dark shimmer skeleton while loading and smooth entrance once loaded.
 */
export function AnimatedImage({
  src,
  alt,
  className = "",
  skeletonClassName = "h-64 w-full rounded-2xl",
  trigger = "inView",
  ready = true,
  delay = 0.15,
}) {
  const [loaded, setLoaded] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const shouldShow = (trigger === "mount" ? ready : true) && loaded;

  return (
    <div className="relative flex justify-center items-center w-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className={`animate-pulse bg-gradient-to-r from-zinc-900 via-zinc-800/80 to-zinc-900 border border-zinc-800/60 ${skeletonClassName}`}
        />
      )}
      <motion.img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        initial={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 0, scale: 0.96, y: 16 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : shouldShow
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.96, y: 16 }
        }
        transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
        className={`${className} ${loaded ? "" : "opacity-0 absolute pointer-events-none"}`}
      />
    </div>
  );
}
