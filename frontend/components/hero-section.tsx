"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Mic, Star, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const floatAnimation = {
  y: [0, -10, 0],
  transition: {
    duration: 3,
    repeat: Infinity,
    ease: "easeInOut",
  },
};

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-20 lg:py-32">
      {/* Ambient glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-purple/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Column - Content */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center lg:text-left"
          >
            {/* Eyebrow badge */}
            <motion.div variants={fadeInUp} className="mb-6">
              <Badge variant="glow" className="px-4 py-2 text-sm">
                <Mic className="w-4 h-4 mr-2" />
                Real-Time Interview Performance Coach
              </Badge>
            </motion.div>

            {/* Main headline */}
            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6"
            >
              <span className="gradient-text">Speak Smarter.</span>
              <br />
              <span className="text-white">Structure Better.</span>
              <br />
              <span className="gradient-text-primary">Get Hired Faster.</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={fadeInUp}
              className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto lg:mx-0 mb-8 leading-relaxed"
            >
              IntervyoAI analyzes your spoken answers in real time — detecting filler 
              words, measuring speaking pace, evaluating STAR structure, and scoring 
              clarity, confidence, and persuasiveness — so you improve instantly, 
              not after rejection.
            </motion.p>

            {/* CTA Section */}
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
              <Link href="/interview">
                <Button variant="glow" size="xl" className="group w-full sm:w-auto">
                  <span className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Start Your Mock Interview Now
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Button>
              </Link>
              <Button variant="outline" size="xl" className="w-full sm:w-auto">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Watch Demo
                </span>
              </Button>
            </motion.div>

            {/* Subtext features */}
            <motion.div
              variants={fadeInUp}
              className="flex flex-wrap gap-4 justify-center lg:justify-start text-sm text-white/50"
            >
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-success rounded-full" />
                Role-specific questions
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-success rounded-full" />
                Instant feedback
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-success rounded-full" />
                No credit card required
              </span>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              variants={fadeInUp}
              className="mt-10 pt-8 border-t border-white/10"
            >
              <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary-400" />
                  <span className="text-white/80 font-medium">
                    Trusted by 5,000+ job seekers
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-warning text-warning"
                    />
                  ))}
                  <span className="ml-2 text-white/60 text-sm">
                    4.9 Average Confidence Boost Rating
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Floating Cards */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="relative hidden lg:block"
          >
            <div className="relative w-full h-[600px]">
              {/* Main feature card */}
              <motion.div
                animate={floatAnimation}
                className="absolute top-0 right-0 w-80"
              >
                <div className="glass-card p-6 glow-border">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center">
                      <Mic className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">Live Analysis</p>
                      <p className="text-xs text-white/50">Real-time feedback</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-white/70">Speaking Pace</span>
                      <span className="text-sm font-semibold text-success">145 WPM</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "75%" }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                        className="h-full bg-gradient-to-r from-success to-accent-cyan rounded-full"
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-white/70">Filler Words</span>
                      <span className="text-sm font-semibold text-warning">3 detected</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "25%" }}
                        transition={{ duration: 1.5, delay: 0.7 }}
                        className="h-full bg-gradient-to-r from-warning to-accent-orange rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* STAR structure card */}
              <motion.div
                animate={{
                  y: [0, -15, 0],
                  transition: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
                }}
                className="absolute top-40 left-0 w-72"
              >
                <div className="glass-card p-5 glow-border">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-accent-purple" />
                    <span className="font-semibold text-white">STAR Structure</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: "Situation", score: 92, color: "from-success to-accent-cyan" },
                      { label: "Task", score: 88, color: "from-primary-500 to-accent-purple" },
                      { label: "Action", score: 95, color: "from-accent-purple to-accent-pink" },
                      { label: "Result", score: 78, color: "from-warning to-accent-orange" },
                    ].map((item, i) => (
                      <div key={item.label} className="flex items-center gap-3">
                        <span className="text-xs text-white/60 w-16">{item.label}</span>
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: item.score + "%" }}
                            transition={{ duration: 1, delay: 0.3 + i * 0.1 }}
                            className={"h-full bg-gradient-to-r rounded-full " + item.color}
                          />
                        </div>
                        <span className="text-xs font-semibold text-white/80 w-8">
                          {item.score}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Confidence score card */}
              <motion.div
                animate={{
                  y: [0, -12, 0],
                  transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 },
                }}
                className="absolute bottom-20 right-10 w-64"
              >
                <div className="glass-card p-5 glow-border">
                  <p className="text-sm text-white/60 mb-3">Confidence Score</p>
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20">
                      <svg className="w-20 h-20 transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="35"
                          stroke="rgba(255,255,255,0.1)"
                          strokeWidth="6"
                          fill="none"
                        />
                        <motion.circle
                          cx="40"
                          cy="40"
                          r="35"
                          stroke="url(#gradient)"
                          strokeWidth="6"
                          fill="none"
                          strokeLinecap="round"
                          initial={{ strokeDasharray: "0 220" }}
                          animate={{ strokeDasharray: "176 220" }}
                          transition={{ duration: 1.5, delay: 0.5 }}
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#6366f1" />
                            <stop offset="50%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1 }}
                          className="text-xl font-bold text-white"
                        >
                          87
                        </motion.span>
                      </div>
                    </div>
                    <div>
                      <p className="text-success font-semibold">Strong Hire</p>
                      <p className="text-xs text-white/50">Top 15% of candidates</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* AI suggestion popup */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ delay: 1.5, duration: 0.5 }}
                className="absolute bottom-0 left-10 w-72"
              >
                <div className="glass-card p-4 border-l-2 border-accent-cyan">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent-cyan/20 flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-accent-cyan" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white mb-1">AI Suggestion</p>
                      <p className="text-xs text-white/60 leading-relaxed">
                        Try adding more specific metrics to quantify your impact in the result section.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
