"use client";

import { useEffect, useRef } from "react";
import type { ComponentPropsWithoutRef } from "react";

type AuroraBackgroundProps = Omit<ComponentPropsWithoutRef<"div">, "children" | "aria-hidden"> & {
  showRadialGradient?: boolean;
};

/** Decorative adaptation of the supplied aurora; never owns section layout. */
export function AuroraBackground({
  className = "",
  showRadialGradient = true,
  ...props
}: AuroraBackgroundProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.active = String(entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div {...props} ref={root} className={`v12-aurora ${className}`} aria-hidden="true" data-radial={showRadialGradient}>
    <div className="v12-aurora__ribbons" />
  </div>;
}
