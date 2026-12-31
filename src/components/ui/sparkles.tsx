"use client";
import React from "react";
import Particles from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { cn } from "@/lib/utils";
import { motion, useAnimation } from "motion/react";

type ParticlesProps = {
  id?: string;
  className?: string;
  background?: string;
  particleSize?: number;
  minSize?: number;
  maxSize?: number;
  speed?: number;
  particleColor?: string;
  particleDensity?: number;
};

export const SparklesCore = (props: ParticlesProps) => {
  const {
    id,
    className,
    background,
    minSize,
    maxSize,
    speed,
    particleColor,
    particleDensity,
  } = props;
  const controls = useAnimation();

  const particlesLoaded = async () => {
    controls.start({ opacity: 1, transition: { duration: 1 } });
  };

  return (
    <motion.div animate={controls} className={cn("opacity-0", className)}>
      <Particles
        id={id}
        className={cn("h-full w-full")}
        particlesLoaded={particlesLoaded}
        options={{
          background: { color: { value: background || "transparent" } },
          fullScreen: { enable: false, zIndex: 1 },
          fpsLimit: 120,
          particles: {
            color: { value: particleColor || "#ffffff" },
            move: {
              enable: true,
              speed: { min: 0.1, max: speed || 1 },
              direction: "none",
              random: false,
              straight: false,
            },
            number: {
              density: { enable: true },
              value: particleDensity || 120,
            },
            opacity: {
              value: { min: 0.1, max: 1 },
              animation: { enable: true, speed: speed || 4 },
            },
            size: {
              value: { min: minSize || 1, max: maxSize || 3 },
            },
            shape: { type: "circle" },
          },
          detectRetina: true,
        }}
      />
    </motion.div>
  );
};
