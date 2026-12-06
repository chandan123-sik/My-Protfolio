import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollUtils() {
  const progressBarRef = useRef(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let rafId = null;

    const updateScroll = () => {
      rafId = null;
      const scrolled = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (scrolled / total) * 100)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${pct}%`;
      }

      const shouldShow = scrolled > 400;
      setShowTop((prev) => (prev === shouldShow ? prev : shouldShow));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "3px",
          width: "0%",
          background: "linear-gradient(90deg, #20b2a6, #a0f0ec)",
          zIndex: 9999,
          boxShadow: "0 0 8px #20b2a6",
          pointerEvents: "none",
        }}
      />

      {/* Back to Top Button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        style={{
          zIndex: 9998,
          opacity: showTop ? 1 : 0,
          transform: showTop ? "translateY(0) scale(1)" : "translateY(16px) scale(0.8)",
          transition: "opacity 0.3s ease, transform 0.3s ease",
          pointerEvents: showTop ? "auto" : "none",
        }}
        className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 w-11 h-11 rounded-full glass border border-primary/40 flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-200 shadow-lg"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </>
  );
}
