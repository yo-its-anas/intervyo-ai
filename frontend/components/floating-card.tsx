"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface FloatingCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  floatDistance?: number;
  hover?: boolean;
}

export function FloatingCard({
  children,
  className,
  delay = 0,
  duration = 4,
  floatDistance = 15,
  hover = true,
}: FloatingCardProps) {
  return (
    <motion.div
      animate={{
        y: [0, -floatDistance, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
      whileHover={hover ? { scale: 1.02, y: -floatDistance - 5 } : undefined}
      className={cn(
        "glass-card p-6 glow-border transition-all duration-300",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
