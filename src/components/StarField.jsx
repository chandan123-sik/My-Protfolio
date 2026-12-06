import { useEffect, useRef } from "react";

const BURST_COLORS = [
  "#20b2a6", "#00fff0", "#ffb703",
  "#c084fc", "#38bdf8", "#ff4d6d",
  "#4ade80", "#ffe066", "#ff6b6b",
  "#a78bfa", "#2dd4bf",
];

export function StarField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId;

    const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);

    const setSize = () => {
      const dpr = getDpr();
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setSize();
    window.addEventListener("resize", setSize);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    // Background stars - fewer on mobile
    const isMobile = window.innerWidth < 768;
    const stars = Array.from({ length: isMobile ? 150 : 300 }, makeStar);

    function makeStar() {
      const isTeal = Math.random() < 0.2;
      return {
        x: Math.random() * W(),
        y: Math.random() * H(),
        r: Math.random() * 1.5 + 0.25,
        alpha: Math.random() * 0.7 + 0.2,
        alphaDir: Math.random() < 0.5 ? 1 : -1,
        alphaSpeed: 0.004 + Math.random() * 0.009,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        color: isTeal ? "#20b2a6" : "#ffffff",
        glow: isTeal ? 6 : 2,
      };
    }

    const bursts = [];
    const BURST_INTERVAL = 180;
    let burstTimer = BURST_INTERVAL - 45;

    function spawnBurst() {
      const x = W() * 0.18 + Math.random() * W() * 0.64;
      const y = H() * 0.15 + Math.random() * H() * 0.65;
      const baseColor = BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)];
      const accentColor = BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)];
      const count = 30 + Math.floor(Math.random() * 16);

      // Luminous ignition flash
      bursts.push({
        type: "flash",
        x,
        y,
        r: 12,
        alpha: 1,
        color: baseColor,
        fade: 0.045,
      });

      // Glowing dot sparks with white-hot cores
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const speed = 2.6 + Math.random() * 4.4;
        const color = Math.random() < 0.6 ? baseColor : accentColor;
        bursts.push({
          type: "dot",
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          r: 2.2 + Math.random() * 2.6,
          color,
          glow: 18,
          fade: 0.014 + Math.random() * 0.01,
          gravity: 0.045 + Math.random() * 0.035,
          drag: 0.962,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.22 + Math.random() * 0.2,
        });
      }

      // Comet-tail streak sparks
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 5.2 + Math.random() * 5.2;
        const color = Math.random() < 0.5 ? baseColor : accentColor;
        bursts.push({
          type: "streak",
          x,
          y,
          trail: [{ x, y }],
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          glow: 20,
          fade: 0.018,
          gravity: 0.055,
          drag: 0.955,
        });
      }

      // Twinkling glitter sparkles
      for (let i = 0; i < 16; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.2;
        const color = Math.random() < 0.5 ? "#ffffff" : accentColor;
        bursts.push({
          type: "glitter",
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          r: 1.2 + Math.random() * 1.4,
          color,
          fade: 0.012 + Math.random() * 0.01,
          gravity: 0.03,
          drag: 0.94,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.35 + Math.random() * 0.3,
        });
      }
    }

    function drawStar(s) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha * 0.45));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawBurst(b) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      if (b.type === "flash") {
        ctx.globalAlpha = Math.max(0, b.alpha * 0.85);
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.28, b.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.type === "dot") {
        const shimmer = 0.72 + 0.28 * Math.sin(b.twinklePhase);
        const alpha = Math.max(0, b.alpha * shimmer);

        // Soft outer radial halo
        ctx.globalAlpha = alpha * 0.55;
        const haloRadius = b.r * 3.4;
        const halo = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, haloRadius);
        halo.addColorStop(0, b.color);
        halo.addColorStop(1, "transparent");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(b.x, b.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Vivid colored spark body
        ctx.globalAlpha = alpha;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();

        // White-hot center core
        if (alpha > 0.25) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.type === "streak") {
        const pts = b.trail;
        if (pts.length >= 2) {
          const tail = pts[0];
          const head = pts[pts.length - 1];
          const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.65, b.color);
          grad.addColorStop(1, "#ffffff");

          ctx.globalAlpha = Math.max(0, b.alpha);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tail.x, tail.y);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
          }
          ctx.stroke();

          // Bright leading tip
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(head.x, head.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.type === "glitter") {
        const flicker = Math.max(0, Math.sin(b.twinklePhase));
        ctx.globalAlpha = Math.max(0, b.alpha * flicker);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function tick() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, W(), H());

        // Draw background stars
        stars.forEach((s) => {
          s.alpha += s.alphaSpeed * s.alphaDir;
          if (s.alpha >= 0.95) { s.alpha = 0.95; s.alphaDir = -1; }
          if (s.alpha <= 0.1) { s.alpha = 0.1; s.alphaDir = 1; }
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 0) s.x = W();
          if (s.x > W()) s.x = 0;
          if (s.y < 0) s.y = H();
          if (s.y > H()) s.y = 0;
          drawStar(s);
        });

        // Burst timer
        burstTimer++;
        if (burstTimer >= BURST_INTERVAL) {
          spawnBurst();
          burstTimer = 0;
        }

        // Update burst particles
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];

          if (b.type === "flash") {
            b.r += 3.6;
            b.alpha -= b.fade;
          } else {
            b.x += b.vx;
            b.y += b.vy;
            b.vy += b.gravity;
            b.vx *= b.drag;
            b.vy *= b.drag;
            b.alpha -= b.fade;

            if (b.twinklePhase !== undefined) {
              b.twinklePhase += b.twinkleSpeed;
            }
            if (b.type === "streak") {
              b.trail.push({ x: b.x, y: b.y });
              if (b.trail.length > 6) {
                b.trail.shift();
              }
            }
          }

          drawBurst(b);

          if (b.alpha <= 0) {
            bursts.splice(i, 1);
          }
        }
      }

      animId = requestAnimationFrame(tick);
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, W(), H());
      stars.forEach(drawStar);
      return () => {
        window.removeEventListener("resize", setSize);
      };
    }

    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", setSize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 1,
        mixBlendMode: "screen",
      }}
    />
  );
}
