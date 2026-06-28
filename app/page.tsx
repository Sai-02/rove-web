"use client";

import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Compass,
  BookOpen,
  Radio,
  Cpu,
  ArrowRight,
  Activity,
  Sparkles,
  Play,
  Zap,
} from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"visualizers" | "articles" | "news" | "ai">("visualizers");

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } },
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background">
      {/* Background Orbs */}
      <div className="absolute top-1/4 -left-1/4 -z-10 h-96 w-96 rounded-full bg-indigo-500/10 blur-[120px]" />
      <div className="absolute top-1/3 -right-1/4 -z-10 h-96 w-96 rounded-full bg-purple-500/10 blur-[120px]" />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="flex flex-col items-center text-center"
        >
          {/* Tagline Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/5 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-400 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>Interactive Engineering Hub</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="mt-6 max-w-4xl bg-gradient-to-b from-white via-neutral-100 to-neutral-500 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl md:text-7xl"
          >
            Where Engineering Meets <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Interactive Clarity
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl leading-relaxed"
          >
            ROVE is an interactive playground for software engineers to visualize complex systems,
            deep-dive into technical concepts, and explore AI-guided learning journeys.
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md px-4"
          >
            <Button
              size="lg"
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-medium border-0 shadow-lg shadow-indigo-500/20 px-8 transition-transform hover:scale-[1.02]"
            >
              Start Exploring
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-border/60 hover:bg-neutral-900 transition-colors text-foreground px-8"
            >
              Read Articles
            </Button>
          </motion.div>

          {/* Terminal / Preview Section */}
          <motion.div
            variants={itemVariants}
            className="mt-20 w-full max-w-5xl rounded-xl border border-border/40 bg-card/40 p-1.5 shadow-2xl backdrop-blur-md"
          >
            <div className="rounded-lg border border-border/40 bg-zinc-950/80 overflow-hidden">
              {/* Terminal Window Header */}
              <div className="flex items-center justify-between border-b border-border/40 px-4 py-3 bg-zinc-900/50">
                <div className="flex space-x-2">
                  <div className="h-3 w-3 rounded-full bg-red-500/80" />
                  <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
                  <div className="h-3 w-3 rounded-full bg-green-500/80" />
                </div>
                <div className="text-xs font-mono text-muted-foreground">rove-interactive-visualizer.js</div>
                <div className="w-12" />
              </div>

              {/* Terminal Inner Navigation */}
              <div className="flex border-b border-border/40 bg-zinc-900/20 text-sm overflow-x-auto">
                {(["visualizers", "articles", "news", "ai"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex items-center space-x-2 px-5 py-3 border-r border-border/40 font-medium transition-colors ${
                      activeTab === tab
                        ? "bg-zinc-900/60 text-white border-b-2 border-b-indigo-500"
                        : "text-muted-foreground hover:text-foreground hover:bg-zinc-900/30"
                    }`}
                  >
                    {tab === "visualizers" && <Compass className="h-4 w-4" />}
                    {tab === "articles" && <BookOpen className="h-4 w-4" />}
                    {tab === "news" && <Radio className="h-4 w-4" />}
                    {tab === "ai" && <Cpu className="h-4 w-4" />}
                    <span className="capitalize">{tab}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Content Display */}
              <div className="p-6 md:p-8 min-h-[360px] text-left">
                {activeTab === "visualizers" && (
                  <motion.div
                    key="visualizers"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div className="flex flex-col justify-center space-y-4">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Activity className="h-5 w-5" />
                        <span className="text-sm font-semibold tracking-wider uppercase">Feature Demo</span>
                      </div>
                      <h3 className="text-2xl font-bold text-white">Consistent Hashing Ring</h3>
                      <p className="text-neutral-400 text-sm leading-relaxed">
                        Visualize node additions, key distributions, and hashing algorithms in real-time. Understand data relocation with instant interactive stats.
                      </p>
                      <div className="flex space-x-3 pt-2">
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                          <Play className="h-4 w-4 mr-1.5 fill-current" />
                          Launch Simulation
                        </Button>
                        <Button size="sm" variant="ghost" className="text-neutral-300 hover:text-white">
                          View Schema
                        </Button>
                      </div>
                    </div>
                    {/* Visual Mock representation */}
                    <div className="relative rounded-lg border border-border/20 bg-zinc-900/60 p-6 flex items-center justify-center min-h-[220px]">
                      <div className="absolute inset-0 flex items-center justify-center opacity-30">
                        <div className="h-32 w-32 rounded-full border border-dashed border-indigo-500 animate-spin-slow" />
                      </div>
                      <div className="relative z-10 flex flex-col items-center space-y-4">
                        <div className="flex items-center space-x-3">
                          <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs">Node A</span>
                          <span className="px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs">Node B</span>
                          <span className="px-2.5 py-1 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 text-xs">Node C</span>
                        </div>
                        <div className="text-xs font-mono text-neutral-400">Keys rebalanced: <span className="text-indigo-400 font-bold">14.2%</span> on Node B split</div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "articles" && (
                  <motion.div
                    key="articles"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-between items-center border-b border-border/10 pb-3">
                      <h3 className="text-xl font-semibold text-white">Recent Deep Dives</h3>
                      <span className="text-xs text-indigo-400 font-mono">3 technical papers</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { title: "Demystifying Raft Consensus", reads: "8 min read", date: "June 25", tag: "Distributed Systems" },
                        { title: "Database Indexing Under the Hood", reads: "12 min read", date: "June 20", tag: "Databases" },
                        { title: "Eventual Consistency in Action", reads: "9 min read", date: "June 14", tag: "System Design" },
                      ].map((item, index) => (
                        <div key={index} className="rounded-lg border border-border/20 bg-zinc-900/40 p-5 hover:border-indigo-500/30 transition-colors">
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-indigo-400">{item.tag}</span>
                          <h4 className="text-base font-bold text-white mt-1 mb-3 line-clamp-2">{item.title}</h4>
                          <div className="flex items-center justify-between text-xs text-neutral-500 font-mono">
                            <span>{item.date}</span>
                            <span>{item.reads}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === "news" && (
                  <motion.div
                    key="news"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center space-x-2 text-pink-400">
                      <Zap className="h-5 w-5" />
                      <span className="text-sm font-semibold tracking-wider uppercase">Live Tech Signal</span>
                    </div>
                    <div className="space-y-3">
                      {[
                        { title: "React 19 goes GA: Compiler integration and server actions default", source: "HN / Vercel", sentiment: "+0.85" },
                        { title: "Node.js integrates native TypeScript support in experimental flag", source: "GitHub Trends", sentiment: "+0.92" },
                      ].map((news, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 rounded-lg border border-border/20 bg-zinc-900/20">
                          <div className="space-y-1">
                            <h4 className="text-sm font-semibold text-white">{news.title}</h4>
                            <span className="text-xs text-neutral-500">{news.source}</span>
                          </div>
                          <span className="text-xs px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 font-mono">{news.sentiment}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === "ai" && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col h-full justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-indigo-400">
                        <Cpu className="h-5 w-5" />
                        <span className="text-sm font-semibold tracking-wider uppercase">AI Tutor sandbox</span>
                      </div>
                      <div className="rounded border border-border/20 bg-zinc-900/60 p-4 font-mono text-sm space-y-2 text-neutral-300">
                        <p className="text-indigo-400 font-bold">&gt; Explain Paxos in 1 sentence</p>
                        <p className="text-white">
                          Paxos is a consensus protocol that ensures a cluster of unreliable computers can agree on a single data value, even if some nodes fail or lose messages.
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center space-x-2">
                      <input
                        type="text"
                        placeholder="Ask ROVE AI: e.g. How does garbage collection work?"
                        className="flex-grow rounded border border-border/40 bg-zinc-900/60 px-4 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-indigo-500"
                        readOnly
                      />
                      <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">Ask</Button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Value Pillars Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-border/10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            {
              title: "Interactive Visualizers",
              description: "Move sliders, add nodes, trigger packet delays, and watch data flow step-by-step.",
              icon: Compass,
              color: "text-indigo-400",
            },
            {
              title: "Technical Articles",
              description: "Curated deep-dives with embedded custom visual components explaining core algorithms.",
              icon: BookOpen,
              color: "text-purple-400",
            },
            {
              title: "Engineering News",
              description: "Aggregated engineering newsletters, release logs, and industry developments.",
              icon: Radio,
              color: "text-pink-400",
            },
            {
              title: "AI-Powered Learning",
              description: "Interactive system design prompts mapped instantly to code repositories and block diagrams.",
              icon: Cpu,
              color: "text-cyan-400",
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ y: -4 }}
                className="group relative rounded-xl border border-border/40 bg-card/20 p-6 shadow-sm hover:bg-card/50 transition-all duration-200"
              >
                <div className={`p-3 rounded-lg bg-zinc-900/80 inline-block ${item.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white mt-4">{item.title}</h3>
                <p className="text-neutral-400 text-sm mt-2 leading-relaxed">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
