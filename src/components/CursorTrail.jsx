import { useEffect, useRef } from "react";

export function CursorTrail() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouchDevice || prefersReducedMotion) return;

    let lastSpawn = 0;
    const THROTTLE_MS = 35;
    const MAX_SPARKS = 24;

    const handleMouseMove = (e) => {
      const now = performance.now();
      if (now - lastSpawn < THROTTLE_MS) return;
      lastSpawn = now;

      if (container.childElementCount >= MAX_SPARKS) {
        container.firstElementChild?.remove();
      }

      const spark = document.createElement("div");
      spark.className = "cursor-spark";
      spark.style.left = `${e.clientX}px`;
      spark.style.top = `${e.clientY}px`;

      const size = 4 + Math.random() * 6;
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;

      const offsetX = (Math.random() - 0.5) * 16;
      const offsetY = (Math.random() - 0.5) * 16;
      spark.style.setProperty("--tx", `${offsetX}px`);
      spark.style.setProperty("--ty", `${offsetY}px`);

      container.appendChild(spark);

      const cleanup = () => spark.remove();
      spark.addEventListener("animationend", cleanup, { once: true });
      setTimeout(cleanup, 650);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      container.replaceChildren();
    };
  }, []);

  return <div ref={containerRef} className="cursor-trail-container" aria-hidden="true" />;
}
