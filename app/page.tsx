"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.09,
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

const pillars = [
  {
    title: "Learn",
    description: "Thoughtful engineering articles and explainers.",
  },
  {
    title: "Build",
    description: "Open-source projects, tools and experiments.",
  },
  {
    title: "Explore",
    description: "Interactive experiences for understanding technology.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-5xl px-6 pt-28 pb-0 sm:pt-36">
        <motion.div initial="hidden" animate="visible" className="flex flex-col">
          {/* Headline — Instrument Serif */}
          <motion.h1
            custom={0}
            variants={fadeUp}
            className="font-serif font-normal text-foreground"
            style={{
              fontSize: "clamp(64px, 8vw, 96px)",
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            Technology,
            <br />
            explained.
          </motion.h1>

          {/* Subtitle — 36px gap from headline */}
          <motion.p
            custom={1}
            variants={fadeUp}
            className="text-foreground/90 font-serif"
            style={{
              marginTop: "40px",
              fontSize: "24px",
              lineHeight: 1.4,
              maxWidth: "560px",
            }}
          >
            ROVE is an engineering platform for people who love understanding
            how technology works.
          </motion.p>

          {/* CTA — 48px gap from subtitle */}
          <motion.div custom={2} variants={fadeUp} style={{ marginTop: "48px" }}>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1 font-sans font-semibold text-foreground transition-opacity hover:opacity-60"
              style={{ fontSize: "15px" }}
            >
              Explore ROVE →
            </Link>
          </motion.div>
        </motion.div>

        {/* macOS Preview Window — 100px gap from CTA */}
        <motion.div
          custom={3}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="w-full rounded-xl border border-border bg-card overflow-hidden"
          style={{ marginTop: "100px" }}
        >
          {/* Title bar */}
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border">
            <div className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <div className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <div className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span
              className="ml-3 font-mono text-muted-foreground select-none"
              style={{ fontSize: "12px", letterSpacing: "0.04em" }}
            >
              rove — visualizer
            </span>
          </div>

          {/* Window body */}
          <div className="px-12 py-16 sm:px-16 sm:py-20 flex flex-col sm:flex-row gap-12 sm:gap-16">
            {/* Left: project info */}
            <div className="flex-1 flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <p
                  className="font-mono text-muted-foreground uppercase"
                  style={{ fontSize: "12px", letterSpacing: "0.18em" }}
                >
                  Project
                </p>
                <h2
                  className="font-sans font-semibold text-foreground"
                  style={{ fontSize: "22px", lineHeight: 1.2, letterSpacing: "-0.01em" }}
                >
                  React Hooks Visualizer
                </h2>
              </div>

              <div className="flex flex-col divide-y divide-border">
                <div className="flex items-center justify-between py-3.5">
                  <span
                    className="font-mono text-muted-foreground uppercase"
                    style={{ fontSize: "12px", letterSpacing: "0.18em" }}
                  >
                    Status
                  </span>
                  <span className="flex items-center gap-2 font-mono text-foreground" style={{ fontSize: "12px" }}>
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Building...
                  </span>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span
                    className="font-mono text-muted-foreground uppercase"
                    style={{ fontSize: "12px", letterSpacing: "0.18em" }}
                  >
                    Next Release
                  </span>
                  <span className="font-mono text-muted-foreground" style={{ fontSize: "12px" }}>
                    Coming Soon
                  </span>
                </div>
                <div className="flex items-center justify-between py-3.5">
                  <span
                    className="font-mono text-muted-foreground uppercase"
                    style={{ fontSize: "12px", letterSpacing: "0.18em" }}
                  >
                    Visibility
                  </span>
                  <span className="font-mono text-foreground" style={{ fontSize: "12px" }}>
                    Built in public.
                  </span>
                </div>
              </div>
            </div>

            {/* Right: code preview */}
            <div
              className="flex-1 rounded-lg border border-border bg-background p-6 font-mono leading-7 text-muted-foreground hidden sm:block"
              style={{ fontSize: "12px" }}
            >
              <p className="text-foreground/30 mb-3">{`// upcoming`}</p>
              <p>
                <span className="text-foreground/50">const</span>
                {" hook = "}
                <span className="text-foreground/50">useVisualizer</span>
                {"("}
              </p>
              <p className="pl-4 text-foreground/40">{"{"}</p>
              <p className="pl-8">
                {"topic"}
                <span className="text-foreground/30">{": "}</span>
                <span className="text-foreground/50">{`'useState'`}</span>
                {","}
              </p>
              <p className="pl-8">
                {"interactive"}
                <span className="text-foreground/30">{": "}</span>
                <span className="text-foreground/50">{"true"}</span>
                {","}
              </p>
              <p className="pl-4 text-foreground/40">{"}"}</p>
              <p>{")"}</p>
              <p className="mt-4 text-foreground/25">
                {`// renders: `}
                <span className="text-amber-400/50">soon</span>
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Pillars ──────────────────────────────────────────────────── */}
      {/* 160px gap from the preview window bottom */}
      <section
        className="mx-auto w-full max-w-5xl px-6"
        style={{ marginTop: "160px", paddingBottom: "140px" }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px border border-border rounded-xl overflow-hidden bg-border">
          {pillars.map((pillar, i) => (
            <motion.div
              key={pillar.title}
              custom={i + 4}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="bg-background p-9 flex flex-col gap-4 cursor-default"
            >
              <h3
                className="font-sans font-semibold text-foreground"
                style={{ fontSize: "24px", lineHeight: 1.2, letterSpacing: "-0.01em" }}
              >
                {pillar.title}
              </h3>
              <p
                className="font-sans text-muted-foreground"
                style={{ fontSize: "15px", lineHeight: 1.7 }}
              >
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
