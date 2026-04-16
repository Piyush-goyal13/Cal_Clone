"use client";

// Lightweight card hover-effect inspired by aceternity.com/components/card-hover-effect
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function HoverEffect({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const arr = React.Children.toArray(children);
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <div className={cn("grid gap-4", className)}>
      {arr.map((child, i) => (
        <div
          key={i}
          className="relative group"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        >
          <AnimatePresence>
            {hovered === i && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-slate-200/60 dark:bg-slate-800/60 block rounded-lg"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.1 } }}
              />
            )}
          </AnimatePresence>
          <div className="relative z-10">{child}</div>
        </div>
      ))}
    </div>
  );
}
