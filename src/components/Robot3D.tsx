"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function Robot3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const hopRef = useRef(0);
  const winkTimerRef = useRef(0);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 380;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.18, 5.2);

    // ------------------------------------------------------------------
    // Studio Lighting (cool sky key, crisp cyan rim, soft amber accent)
    // ------------------------------------------------------------------
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 2.1);
    rimCyan.position.set(-4, 2.2, -2.5);
    scene.add(rimCyan);

    const fillViolet = new THREE.PointLight(0x818cf8, 12, 12);
    fillViolet.position.set(3.2, -1.6, 2.5);
    scene.add(fillViolet);

    const visorGlow = new THREE.PointLight(0x38bdf8, 4.5, 4);
    visorGlow.position.set(0, 0.55, 1.45);
    scene.add(visorGlow);

    // ------------------------------------------------------------------
    // Materials (clean glossy ceramic + brushed metal + glass visor)
    // ------------------------------------------------------------------
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.32,
      metalness: 0.78,
    });

    const darkJointMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.45,
      metalness: 0.65,
    });

    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0x020617,
      roughness: 0.06,
      metalness: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.6,
      roughness: 0.1,
    });

    const earGlowMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xfbbf24,
      emissiveIntensity: 2.4,
      roughness: 0.15,
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 2.2,
      roughness: 0.15,
    });

    const holoRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
    });

    // ------------------------------------------------------------------
    // Robot Hierarchy
    // ------------------------------------------------------------------
    const robotRoot = new THREE.Group();
    scene.add(robotRoot);

    // Subtle orbiting halo ring
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.018, 16, 80),
      holoRingMat
    );
    halo.rotation.x = Math.PI * 0.43;
    halo.position.y = -0.35;
    robotRoot.add(halo);

    // Body group (rotates gently toward cursor)
    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = -0.58;
    robotRoot.add(bodyGroup);

    const torso = new THREE.Mesh(
      new RoundedBoxGeometry(1.24, 1.02, 0.88, 6, 0.28),
      ceramicMat
    );
    bodyGroup.add(torso);

    // Chest bezel + glowing status bar
    const chestPanel = new THREE.Mesh(
      new RoundedBoxGeometry(0.62, 0.34, 0.12, 4, 0.08),
      darkJointMat
    );
    chestPanel.position.set(0, 0.08, 0.41);
    bodyGroup.add(chestPanel);

    const powerCore = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.22, 8, 16),
      coreMat
    );
    powerCore.rotation.z = Math.PI / 2;
    powerCore.position.set(0, 0.08, 0.47);
    bodyGroup.add(powerCore);

    // Floating lower waist base
    const baseCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.22, 0.26, 28),
      accentMat
    );
    baseCap.position.y = -0.58;
    bodyGroup.add(baseCap);

    // Floating thruster glow under base
    const thrusterGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.21, 28),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
      })
    );
    thrusterGlow.rotation.x = Math.PI / 2;
    thrusterGlow.position.y = -0.72;
    bodyGroup.add(thrusterGlow);

    // Left & Right floating arms
    const makeArm = (side: -1 | 1) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.86, 0.12, 0);

      const shoulder = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 20),
        accentMat
      );
      arm.add(shoulder);

      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.14, 0.38, 8, 18),
        ceramicMat
      );
      forearm.position.set(side * 0.05, -0.34, 0.05);
      forearm.rotation.z = side * 0.18;
      arm.add(forearm);

      return arm;
    };

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    bodyGroup.add(leftArm, rightArm);

    // Neck joint
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.26, 0.28, 24),
      darkJointMat
    );
    neck.position.y = 0.04;
    robotRoot.add(neck);

    // Head group (tracks cursor aggressively & smoothly)
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.66;
    robotRoot.add(headGroup);

    const headShell = new THREE.Mesh(
      new RoundedBoxGeometry(1.76, 1.24, 1.18, 7, 0.34),
      ceramicMat
    );
    headGroup.add(headShell);

    // Inset glossy glass visor
    const visor = new THREE.Mesh(
      new RoundedBoxGeometry(1.38, 0.78, 0.24, 6, 0.22),
      visorMat
    );
    visor.position.set(0, 0.01, 0.52);
    headGroup.add(visor);

    // Glowing LED Eyes
    const leftEye = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13, 0.13, 10, 20),
      eyeMat
    );
    leftEye.position.set(-0.34, 0.04, 0.66);
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.13, 0.13, 10, 20),
      eyeMat
    );
    rightEye.position.set(0.34, 0.04, 0.66);
    headGroup.add(rightEye);

    // Subtle friendly glowing smile line
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.022, 10, 24, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, -0.16, 0.65);
    headGroup.add(smile);

    // Side metallic ear pods with glowing rings
    const makeEar = (side: -1 | 1) => {
      const ear = new THREE.Group();
      ear.position.set(side * 0.91, 0.02, 0);

      const pod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.16, 28),
        accentMat
      );
      pod.rotation.z = Math.PI / 2;
      ear.add(pod);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.032, 12, 28),
        earGlowMat
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.x = side * 0.09;
      ear.add(ring);

      return ear;
    };
    headGroup.add(makeEar(-1), makeEar(1));

    // Antenna + golden beacon orb
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.045, 0.34, 16),
      accentMat
    );
    stalk.position.set(0, 0.76, 0);
    headGroup.add(stalk);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 20),
      beaconMat
    );
    beacon.position.set(0, 0.96, 0);
    headGroup.add(beacon);

    // ------------------------------------------------------------------
    // Pointer tracking (global window)
    // ------------------------------------------------------------------
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      pointerRef.current.x = Math.max(-1, Math.min(1, (e.clientX - cx) / 420));
      pointerRef.current.y = Math.max(-1, Math.min(1, (e.clientY - cy) / 320));
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // Resize handling
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(100, entry.contentRect.width);
      const h = Math.max(100, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // ------------------------------------------------------------------
    // Animation Loop (smooth 60fps spring-like damping + natural blink)
    // ------------------------------------------------------------------
    let rafId = 0;
    const clock = new THREE.Clock();
    let nextBlinkAt = 2.6;
    let blinkProgress = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      // Smooth head look-at toward cursor
      headGroup.rotation.y = THREE.MathUtils.lerp(
        headGroup.rotation.y,
        px * 0.62,
        0.09
      );
      headGroup.rotation.x = THREE.MathUtils.lerp(
        headGroup.rotation.x,
        py * 0.34,
        0.09
      );
      headGroup.rotation.z = THREE.MathUtils.lerp(
        headGroup.rotation.z,
        -px * 0.08,
        0.07
      );

      // Eyes shift slightly inside visor for lifelike tracking
      leftEye.position.x = THREE.MathUtils.lerp(
        leftEye.position.x,
        -0.34 + px * 0.08,
        0.15
      );
      rightEye.position.x = THREE.MathUtils.lerp(
        rightEye.position.x,
        0.34 + px * 0.08,
        0.15
      );
      leftEye.position.y = THREE.MathUtils.lerp(
        leftEye.position.y,
        0.04 - py * 0.055,
        0.15
      );
      rightEye.position.y = THREE.MathUtils.lerp(
        rightEye.position.y,
        0.04 - py * 0.055,
        0.15
      );

      // Body follows subtly with lag
      bodyGroup.rotation.y = THREE.MathUtils.lerp(
        bodyGroup.rotation.y,
        px * 0.24,
        0.05
      );
      bodyGroup.rotation.x = THREE.MathUtils.lerp(
        bodyGroup.rotation.x,
        py * 0.1,
        0.05
      );

      // Idle hover bob + click hop
      hopRef.current = THREE.MathUtils.lerp(hopRef.current, 0, 0.12);
      robotRoot.position.y = Math.sin(elapsed * 2.1) * 0.12 + hopRef.current;

      // Floating arms gentle sway
      leftArm.position.y = 0.12 + Math.sin(elapsed * 2.6) * 0.05;
      rightArm.position.y = 0.12 + Math.sin(elapsed * 2.6 + 1.2) * 0.05;
      rightArm.rotation.x = THREE.MathUtils.lerp(
        rightArm.rotation.x,
        winkTimerRef.current > 0 ? -0.95 : Math.sin(elapsed * 1.4) * 0.12,
        0.15
      );

      // Rotating halo + beacon pulse
      halo.rotation.z = elapsed * 0.4;
      beaconMat.emissiveIntensity = 1.8 + Math.sin(elapsed * 3.8) * 0.8;
      coreMat.emissiveIntensity = 1.6 + Math.sin(elapsed * 2.8) * 0.6;

      // Natural auto-blink + click wink
      if (winkTimerRef.current > 0) {
        winkTimerRef.current = Math.max(0, winkTimerRef.current - 0.016);
        leftEye.scale.y = 1;
        rightEye.scale.y = 0.14;
      } else {
        if (elapsed > nextBlinkAt) {
          blinkProgress = 1;
          nextBlinkAt = elapsed + 2.8 + Math.random() * 2.6;
        }
        if (blinkProgress > 0) {
          blinkProgress = Math.max(0, blinkProgress - 0.14);
          const squeeze = Math.sin(blinkProgress * Math.PI);
          const sy = Math.max(0.12, 1 - squeeze * 0.9);
          leftEye.scale.y = sy;
          rightEye.scale.y = sy;
        } else {
          leftEye.scale.y = 1;
          rightEye.scale.y = 1;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      resizeObserver.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleClick = () => {
    hopRef.current = 0.28;
    winkTimerRef.current = 0.48;
  };

  return (
    <div
      onClick={handleClick}
      title="Move your cursor or click me!"
      className="relative mx-auto flex h-[340px] w-full max-w-[440px] cursor-pointer select-none items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-slate-950/35 shadow-2xl backdrop-blur sm:h-[390px]"
    >
      {/* Ambient spotlight glow behind the 3D robot */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(56,189,248,0.3),transparent_66%)]" />

      {!webglError ? (
        <div ref={mountRef} className="relative z-10 h-full w-full" />
      ) : (
        <div className="z-10 text-center text-sm font-semibold text-sky-200">
          3D Preview unavailable on this device
        </div>
      )}

      {/* Clean bottom bar — ZERO watermark */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/70 px-3 py-1 text-[11px] font-semibold text-sky-200 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Move cursor · Click to wave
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
