"use client";

import { useEffect, useRef } from "react";
import type { ComponentPropsWithoutRef } from "react";

export type FlowVariant = "silk" | "contour" | "ribbons" | "petals";

type AuroraBackgroundProps = Omit<ComponentPropsWithoutRef<"div">, "children" | "aria-hidden"> & {
  variant?: FlowVariant;
  contained?: boolean;
  quiet?: boolean;
  showRadialGradient?: boolean;
};

/** Decorative red/white surfaces; the host section retains all layout and content. */
export function AuroraBackground({
  className = "",
  variant = "silk",
  contained = false,
  quiet = false,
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

  return <div {...props} ref={root} className={`v12-aurora ${className}`} aria-hidden="true" data-variant={variant} data-contained={contained} data-quiet={quiet} data-radial={showRadialGradient}>
    <div className="v12-aurora__ribbons" />
  </div>;
}
