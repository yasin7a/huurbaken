"use client";

import Image from "next/image";
import { animate, motion, MotionConfig, useInView, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { Link } from "@/i18n/navigation";

export type HeroCopy = {
  lines: string[];
  sub: string;
  lead: string;
  cta: string;
  imageNote: string;
  imageNote2: string;
  detailNote: string;
  wordList: string[];
  numbers: { value: string; label: string }[];
  scroll: string;
  legal: string;
  response: string;
  imageAlt: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;
const micro = "text-[0.625rem] leading-[2] tracking-[0.32em] uppercase";

// every letter rises out of its own line mask
function Letters({ text, delay }: { text: string; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.04em]" aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: "110%", rotate: 6 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.028 }}
        >
          {ch === " " ? " " : ch}
        </motion.span>
      ))}
    </span>
  );
}

function Fade({ children, delay = 0, className = "", y = 14 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

function Curtain({ from, delay, className = "", children }: { from: "bottom" | "left" | "top"; delay: number; className?: string; children: ReactNode }) {
  const start = { bottom: "inset(100% 0% 0% 0%)", left: "inset(0% 100% 0% 0%)", top: "inset(0% 0% 100% 0%)" }[from];
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      initial={{ clipPath: start }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 1.6, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function Counter({ value, delay }: { value: string; delay: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    const el = ref.current;
    if (!inView || !el) return;
    const target = Number(value);
    const controls = animate(0, target, {
      duration: 1.8,
      delay,
      ease: EASE,
      onUpdate: (v) => (el.textContent = String(Math.round(v)).padStart(value.length, "0")),
    });
    return () => controls.stop();
  }, [inView, value, delay]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

function MagneticCta({ href, children }: { href: "/sell"; children: ReactNode }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 });
  const sy = useSpring(y, { stiffness: 220, damping: 18 });

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.25);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  }

  return (
    <motion.div
      style={{ x: sx, y: sy }}
      onMouseMove={onMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="inline-block"
    >
      <Link
        href={href}
        className="group inline-flex items-center gap-4 rounded-full bg-beacon px-8 py-4 text-[0.75rem] font-medium tracking-[0.22em] text-paper uppercase transition-[gap,background-color] duration-500 hover:gap-6 hover:bg-beacon-dark"
      >
        {children}
        <Arrow className="w-6" />
      </Link>
    </motion.div>
  );
}

export function HomeHero({ copy }: { copy: HeroCopy }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-28%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0.5]);

  // the photo leans a few pixels toward the cursor
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 50, damping: 20 });
  const py = useSpring(my, { stiffness: 50, damping: 20 });

  function onMove(e: MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * -24);
    my.set(((e.clientY - r.top) / r.height - 0.5) * -16);
  }

  // each line starts once the previous one is roughly half way
  const lineDelays = copy.lines.map((_, i) => 0.25 + copy.lines.slice(0, i).reduce((sum, l) => sum + 0.12 + l.length * 0.012, 0));

  return (
    <MotionConfig reducedMotion="user">
      <section ref={ref} onMouseMove={onMove} className="shell pt-4 pb-6 lg:pt-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <motion.div style={{ y: textY, opacity: textOpacity }} className="flex flex-col lg:col-span-5">
            <h1 className="font-display text-[clamp(3.8rem,6.6vw,6.6rem)] leading-[0.88] tracking-[-0.01em] whitespace-nowrap text-ink uppercase">
              <span className="sr-only">{copy.lines.join(" ")}</span>
              {copy.lines.map((line, i) => (
                <Letters key={line} text={line} delay={lineDelays[i]} />
              ))}
            </h1>
            <Fade delay={1}>
              <p className={`${micro} mt-8 max-w-sm text-[0.75rem] tracking-[0.26em] text-ink/80`}>{copy.sub}</p>
              <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-ink/75">{copy.lead}</p>
            </Fade>
            <Fade delay={1.2} className="mt-9">
              <MagneticCta href="/sell">{copy.cta}</MagneticCta>
            </Fade>
          </motion.div>

          <Curtain from="bottom" delay={0.1} className="aspect-[16/11] lg:col-span-7 lg:aspect-auto lg:min-h-[32rem]">
            <motion.div className="absolute -inset-[6%]" style={{ y: imageY }}>
              <motion.div className="absolute inset-0" style={{ x: px, y: py }}>
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.22 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 2.6, ease: EASE, delay: 0.1 }}
                >
                  <Image
                    src="/images/house-soft-light.jpg"
                    alt={copy.imageAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                </motion.div>
              </motion.div>
            </motion.div>
            <div className="absolute top-6 right-6 flex gap-4">
              <motion.span
                className="w-px origin-top bg-white/70"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 1.2, ease: EASE, delay: 1.4 }}
              />
              <Fade delay={1.55} y={6}>
                <p className={`${micro} whitespace-pre-line text-white`}>{copy.imageNote}</p>
              </Fade>
            </div>
            <Fade delay={1.7} y={6} className="absolute right-6 bottom-6 text-right">
              <p className={`${micro} whitespace-pre-line text-white`}>{copy.imageNote2}</p>
            </Fade>
          </Curtain>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-12">
          <Curtain from="left" delay={0.7} className="aspect-[16/10] md:col-span-5 md:aspect-auto md:min-h-[15rem]">
            <motion.div className="absolute inset-0" initial={{ scale: 1.18 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE, delay: 0.7 }}>
              <Image src="/images/living-room-warm.jpg" alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-br from-black/35 via-transparent to-transparent" />
            <Fade delay={1.9} y={6} className="absolute top-6 left-6">
              <p className={`${micro} whitespace-pre-line text-white`}>{copy.detailNote}</p>
              <motion.span
                className="mt-3 block h-px w-10 origin-left bg-white/70"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, ease: EASE, delay: 2.1 }}
              />
            </Fade>
          </Curtain>

          <div className="grid grid-cols-2 md:col-span-4">
            {copy.numbers.map((n, i) => (
              <Fade key={n.value} delay={1 + i * 0.15} className="relative flex flex-col items-center justify-center py-6 text-center">
                {i > 0 && (
                  <motion.span
                    className="absolute inset-y-4 left-0 w-px origin-top bg-ink/20"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 1.2, ease: EASE, delay: 1.3 }}
                  />
                )}
                <p className="font-display text-[clamp(4rem,7vw,6.5rem)] leading-none">
                  <Counter value={n.value} delay={1.1 + i * 0.2} />
                </p>
                <p className={`${micro} mt-4 max-w-[12rem] tracking-[0.24em] text-ink/80`}>{n.label}</p>
              </Fade>
            ))}
          </div>

          <div className="flex gap-5 md:col-span-3">
            <Curtain from="top" delay={0.9} className="min-h-[13rem] flex-1">
              <motion.div
                className="absolute -inset-[8%]"
                animate={{ x: ["0%", "-3%", "1%", "0%"], y: ["0%", "2%", "-1%", "0%"], rotate: [0, 0.6, -0.4, 0] }}
                transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
              >
                <Image src="/images/plant-shadow.jpg" alt="" fill sizes="20vw" className="object-cover" />
              </motion.div>
            </Curtain>
            <ul className={`${micro} flex flex-col text-ink/80`}>
              {copy.wordList.map((w, i) => (
                <motion.li
                  key={w}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 1.3 + i * 0.08 }}
                >
                  {w}
                </motion.li>
              ))}
              <motion.li
                aria-hidden="true"
                className="mt-3 h-px w-10 origin-left bg-ink/60"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, ease: EASE, delay: 2 }}
              />
            </ul>
          </div>
        </div>

        <div className="mt-8">
          <motion.span
            className="block h-px origin-left bg-line"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.6, ease: EASE, delay: 1.5 }}
          />
          <Fade delay={1.8} y={0} className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <span className={`${micro} flex items-center gap-3 text-ink/75`}>
              <span className="relative block h-6 w-px overflow-hidden bg-ink/15">
                <motion.span
                  className="absolute inset-x-0 top-0 h-2 bg-beacon"
                  animate={{ y: ["-100%", "300%"] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                />
              </span>
              {copy.scroll}
            </span>
            <span className={`${micro} text-ink/75`}>{copy.response}</span>
            <span className={`${micro} text-ink/75`}>{copy.legal}</span>
          </Fade>
        </div>
      </section>
    </MotionConfig>
  );
}
