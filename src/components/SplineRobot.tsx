"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

const DEFAULT_SPLINE_URL =
  process.env.NEXT_PUBLIC_SPLINE_ROBOT_URL ||
  "https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode";

export function SplineRobot() {
  const [splineReady, setSplineReady] = useState(false);
  const [splineFailed, setSplineFailed] = useState(false);
  const [wink, setWink] = useState(false);
  const [pose, setPose] = useState({ rx: 0, ry: 0, ex: 0, ey: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLElement | null>(null);

  // Smooth global cursor tracking for the instant 3D fallback robot
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 280));
      setPose({
        rx: -ny * 16,
        ry: nx * 24,
        ex: nx * 10,
        ey: ny * 7,
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Dynamically load Spline's official lightweight <spline-viewer> web component
  // (avoids React 19 peer-dependency errors and keeps SSR completely clean)
  useEffect(() => {
    if (!DEFAULT_SPLINE_URL) return;

    const SCRIPT_ID = "spline-viewer-script";
    let cancelled = false;

    const initViewer = () => {
      if (cancelled || !containerRef.current) return;
      const host = containerRef.current.querySelector("[data-spline-host]");
      if (!host) return;
      host.innerHTML = "";

      const viewer = document.createElement("spline-viewer");
      viewer.setAttribute("url", DEFAULT_SPLINE_URL);
      viewer.setAttribute("events-target", "global");
      viewer.setAttribute("loading-anim-type", "none");
      viewer.style.width = "100%";
      viewer.style.height = "100%";
      viewer.style.display = "block";
      viewer.style.background = "transparent";

      const onLoad = () => {
        if (!cancelled) setSplineReady(true);
      };
      const onError = () => {
        if (!cancelled) setSplineFailed(true);
      };

      viewer.addEventListener("load-complete", onLoad);
      viewer.addEventListener("error", onError);
      host.appendChild(viewer);
      viewerRef.current = viewer;

      // Fallback timer in case Spline CDN is slow/blocked
      const timeout = window.setTimeout(() => {
        if (!cancelled && !viewer.shadowRoot?.querySelector("canvas")) {
          setSplineFailed(true);
        }
      }, 12000);

      return () => {
        window.clearTimeout(timeout);
        viewer.removeEventListener("load-complete", onLoad);
        viewer.removeEventListener("error", onError);
      };
    };

    let cleanupViewer: (() => void) | undefined;

    if (customElements.get("spline-viewer")) {
      cleanupViewer = initViewer();
    } else {
      let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.type = "module";
        script.src =
          "https://unpkg.com/@splinetool/viewer@1.9.82/build/spline-viewer.js";
        document.head.appendChild(script);
      }
      const handleScriptLoad = () => {
        cleanupViewer = initViewer();
      };
      const handleScriptError = () => {
        if (!cancelled) setSplineFailed(true);
      };
      script.addEventListener("load", handleScriptLoad);
      script.addEventListener("error", handleScriptError);

      return () => {
        cancelled = true;
        script?.removeEventListener("load", handleScriptLoad);
        script?.removeEventListener("error", handleScriptError);
        cleanupViewer?.();
      };
    }

    return () => {
      cancelled = true;
      cleanupViewer?.();
    };
  }, []);

  const triggerWink = () => {
    setWink(true);
    window.setTimeout(() => setWink(false), 380);
  };

  return (
    <div
      ref={containerRef}
      onClick={triggerWink}
      className="relative mx-auto flex h-[340px] w-full max-w-[440px] cursor-pointer select-none items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-slate-950/35 shadow-2xl backdrop-blur sm:h-[390px]"
    >
      {/* Subtle radial spotlight */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.28),transparent_68%)]" />

      {/* Live Spline 3D scene host */}
      {!splineFailed ? (
        <div
          data-spline-host
          className={`absolute inset-0 z-10 h-full w-full transition-opacity duration-700 ${
            splineReady ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}

      {/* Instant 3D cursor-tracking fallback robot (shown while Spline loads or if offline) */}
      {!splineReady ? (
        <div
          className="animate-robot-float relative z-0 flex flex-col items-center justify-center"
          style={{ perspective: "900px" }}
        >
          {/* Floating robot head */}
          <div
            className="relative transition-transform duration-150 ease-out"
            style={{
              transform: `rotateX(${pose.rx}deg) rotateY(${pose.ry}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* Antenna */}
            <div className="mx-auto flex flex-col items-center">
              <div className="h-4 w-4 rounded-full bg-amber-300 shadow-[0_0_18px_rgba(252,211,77,0.9)]" />
              <div className="h-5 w-1.5 rounded-full bg-slate-300" />
            </div>

            {/* Ears */}
            <div className="relative flex items-center">
              <div className="h-12 w-4 -translate-x-1 rounded-l-xl bg-gradient-to-b from-slate-200 to-slate-500 shadow-lg" />

              {/* Head shell */}
              <div className="relative flex h-32 w-44 items-center justify-center rounded-[2.2rem] border border-white/50 bg-gradient-to-br from-white via-slate-200 to-slate-400 shadow-[0_22px_50px_rgba(15,23,42,0.55),inset_0_4px_12px_rgba(255,255,255,0.95)]">
                {/* Gloss highlight */}
                <div className="pointer-events-none absolute left-5 right-5 top-2.5 h-5 rounded-full bg-white/70 blur-[2px]" />

                {/* Visor screen */}
                <div className="relative flex h-20 w-36 items-center justify-center gap-7 overflow-hidden rounded-2xl border border-sky-400/40 bg-gradient-to-b from-slate-900 to-slate-950 shadow-[inset_0_4px_16px_rgba(0,0,0,0.8)]">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-sky-400/15 to-transparent" />

                  {/* Eyes that physically track the cursor */}
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className="relative flex items-center justify-center transition-transform duration-100 ease-out"
                      style={{
                        transform: `translate(${pose.ex}px, ${pose.ey}px)`,
                      }}
                    >
                      <div
                        className={`w-7 rounded-full bg-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.95)] transition-all duration-150 ${
                          wink && idx === 1 ? "h-1.5" : "h-8"
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-12 w-4 translate-x-1 rounded-r-xl bg-gradient-to-b from-slate-200 to-slate-500 shadow-lg" />
            </div>

            {/* Neck + Torso */}
            <div className="mx-auto mt-1 flex flex-col items-center">
              <div className="h-3.5 w-10 rounded-full bg-slate-500 shadow-inner" />
              <div className="relative mt-0.5 flex h-20 w-32 items-center justify-center rounded-t-[2rem] rounded-b-[1.4rem] border border-white/40 bg-gradient-to-br from-white via-slate-200 to-slate-400 shadow-[0_20px_40px_rgba(15,23,42,0.5)]">
                <div className="flex h-8 w-16 items-center justify-center rounded-xl bg-slate-900 shadow-inner">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                </div>
              </div>
            </div>
          </div>

          {/* Ground shadow */}
          <div className="mt-4 h-3 w-36 rounded-full bg-slate-950/50 blur-md" />
        </div>
      ) : null}

      {/* Floating interactive pill */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/70 px-3 py-1 text-[11px] font-semibold text-sky-200 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {splineReady ? "Interactive 3D · Move your cursor" : "3D Bot · Move your cursor"}
        </span>
        <Link
          href="/products?deals=1"
          className="pointer-events-auto rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-slate-950 shadow transition hover:bg-amber-300"
        >
          Shop Deals →
        </Link>
      </div>
    </div>
  );
}
