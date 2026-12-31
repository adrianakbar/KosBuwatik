"use client";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface Meteor {
  id: number;
  left: number;
  delay: number;
  duration: number;
}

export function Meteors({
  number = 20,
  className,
}: {
  number?: number;
  className?: string;
}) {
  const [meteors, setMeteors] = useState<Meteor[]>([]);

  useEffect(() => {
    setMeteors(
      Array.from({ length: number }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 5,
        duration: Math.floor(Math.random() * 8 + 2),
      }))
    );
  }, [number]);

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      {meteors.map((m) => (
        <span
          key={m.id}
          className="animate-meteor-effect absolute h-0.5 w-0.5 rotate-[215deg] rounded-full bg-primary-foreground before:absolute before:top-1/2 before:-z-10 before:h-[1px] before:w-[50px] before:-translate-y-1/2 before:bg-gradient-to-r before:from-primary-foreground/70 before:to-transparent"
          style={{
            left: `${m.left}%`,
            top: "-10px",
            animationDelay: `${m.delay}s`,
            animationDuration: `${m.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
