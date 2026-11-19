"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heroState } from "@/lib/motion";

/*
 * The protostar: a sphere shaded with stippled grain instead of a smooth
 * gradient (the digital-of-things look), lit from a direction that leans
 * toward the pointer. A thin H-alpha rim on the lower-right reads as the
 * hot inner edge of the accretion disk.
 *
 * Orthographic camera at zoom 1, so world units are CSS pixels and the
 * sphere radius here is the same `radius` the glyph disk uses.
 */

const vert = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const frag = /* glsl */ `
  uniform vec3 uLight;
  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uReveal;
  varying vec3 vN;
  varying vec3 vV;

  // Dave Hoskins' hash12: no axis-aligned banding at large pixel coords.
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 n = normalize(vN);
    float d = dot(n, normalize(uLight));
    // Soft terminator, then a gentle gamma so the dark side keeps detail.
    float tone = pow(smoothstep(-0.4, 1.0, d), 1.3);

    // Stippled grain: threshold tone against animated per-pixel noise,
    // blended with the smooth tone so it reads as grain, not dithering.
    float g = hash(gl_FragCoord.xy + floor(uTime * 10.0) * vec2(17.3, 31.7));
    float stip = mix(tone, step(g, tone), 0.38);
    vec3 col = mix(vec3(0.045), vec3(0.90, 0.90, 0.875), stip);

    // H-alpha rim on the side facing the disk's hot inner edge.
    float facing = max(dot(n, vV), 0.0);
    float rim = pow(1.0 - facing, 2.6);
    float side = smoothstep(0.05, 0.95, dot(n, normalize(vec3(0.75, -0.55, 0.35))));
    col += uAccent * rim * side * 0.9;

    gl_FragColor = vec4(col * uReveal, 1.0);
  }
`;

function Sphere({ radius, accent }: { radius: number; accent: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uLight: { value: new THREE.Vector3(-0.6, 0.7, 0.8) },
      uAccent: { value: new THREE.Color(accent) },
      uTime: { value: 0 },
      uReveal: { value: 0 },
    }),
    [accent],
  );

  // Per-frame writes go through refs (three objects), never React state.
  useFrame((state, dt) => {
    const m = mat.current;
    if (!m) return;
    const u = m.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uReveal.value = heroState.reveal;
    // Light leans toward the pointer; eased so it drifts, never snaps.
    const tx = -0.6 + heroState.px * 0.55;
    const ty = 0.7 - heroState.py * 0.45;
    const L = u.uLight.value as THREE.Vector3;
    const k = 1 - Math.pow(0.02, dt);
    L.x += (tx - L.x) * k;
    L.y += (ty - L.y) * k;
    if (mesh.current) {
      // Slow breathing, and a slight shrink as the hero scrolls away.
      const s = radius * (1 + Math.sin(state.clock.elapsedTime * 0.6) * 0.006) * (1 - heroState.scroll * 0.08);
      mesh.current.scale.setScalar(s);
    }
  });

  return (
    <mesh ref={mesh} scale={radius}>
      <sphereGeometry args={[1, 128, 96]} />
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} />
    </mesh>
  );
}

export default function Protostar({ radius, accent, active }: { radius: number; accent: string; active: boolean }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1000], zoom: 1, near: 1, far: 3000 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      dpr={[1, 2]}
      frameloop={active ? "always" : "never"}
      style={{ position: "absolute", inset: 0, zIndex: 1 }}
      aria-hidden="true"
    >
      <Sphere radius={radius} accent={accent} />
    </Canvas>
  );
}
