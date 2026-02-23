"use client";

import { motion } from "framer-motion";
import { Settings, Mic, BarChart3, Award } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Settings,
    title: "Choose Your Role",
    description:
      "Select your target position (SDE, PM, Marketing, DevOps) and experience level to get tailored interview questions.",
  },
  {
    number: "02",
    icon: Mic,
    title: "Record Your Answer",
    description:
      "Speak naturally as you would in a real interview. Our AI listens and transcribes in real-time.",
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Get Instant Analysis",
    description:
      "Receive immediate feedback on filler words, speaking pace, STAR structure, and confidence levels.",
  },
  {
    number: "04",
    icon: Award,
    title: "Review Your Report",
    description:
      "Access a comprehensive performance report with strengths, areas for improvement, and personalized action plan.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative py-24 lg:py-32 overflow-hidden">
      <div className="container mx-auto max-w-7xl px-4">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="text-primary-400 font-semibold text-sm uppercase tracking-wider">
            How It Works
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            <span className="text-white">Simple Process, </span>
            <span className="gradient-text-primary">Powerful Results</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Get started in minutes and see immediate improvement in your
            interview performance.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                {/* Step card */}
                <div className="glass-card p-6 text-center h-full">
                  {/* Number badge */}
                  <div className="relative inline-flex mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center shadow-glow">
                      <step.icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-background-dark border border-primary-500/50 flex items-center justify-center text-xs font-bold text-primary-400">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-white/60 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
