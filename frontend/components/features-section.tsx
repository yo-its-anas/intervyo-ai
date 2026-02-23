"use client";

import { motion } from "framer-motion";
import {
  Mic,
  Brain,
  BarChart3,
  Target,
  Zap,
  Shield,
  Clock,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    icon: Mic,
    title: "Voice Analysis",
    description:
      "Real-time transcription with filler word detection. Know exactly what weakens your delivery.",
    color: "from-primary-500 to-accent-cyan",
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    description:
      "Mistral AI evaluates your answers for structure, clarity, and persuasiveness instantly.",
    color: "from-accent-purple to-accent-pink",
  },
  {
    icon: Target,
    title: "STAR Format Detection",
    description:
      "Automatic detection of Situation, Task, Action, Result structure with actionable feedback.",
    color: "from-success to-accent-cyan",
  },
  {
    icon: BarChart3,
    title: "Speaking Metrics",
    description:
      "Track words per minute, pause patterns, and speaking confidence with precision.",
    color: "from-warning to-accent-orange",
  },
  {
    icon: Clock,
    title: "Instant Feedback",
    description:
      "No waiting for results. Get improvement suggestions the moment you finish speaking.",
    color: "from-primary-500 to-primary-300",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description:
      "Comprehensive reports showing your improvement journey over time.",
    color: "from-accent-pink to-accent-purple",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function FeaturesSection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="container mx-auto max-w-7xl px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-primary-400 font-semibold text-sm uppercase tracking-wider">
            Features
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            <span className="text-white">Everything You Need to </span>
            <span className="gradient-text-primary">Ace Your Interview</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Powered by advanced AI to analyze every aspect of your interview
            performance and provide actionable insights.
          </p>
        </motion.div>

        {/* Features grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group"
            >
              <div className="glass-card p-6 h-full glow-border transition-all duration-300 hover:border-white/20">
                <div
                  className={
                    "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-5 " +
                    feature.color
                  }
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-white/60 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
