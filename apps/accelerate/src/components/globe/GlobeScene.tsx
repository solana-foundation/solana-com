"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getLandPoints } from "./landMask";

export type GlobeCity = "hongKong" | "miami";

/** Host cities of the 2027 series, in the order the series visits them. */
const CITIES: Record<GlobeCity, { lat: number; lon: number; color: string }> = {
  hongKong: { lat: 22.28, lon: 114.17, color: "#19FB9B" },
  miami: { lat: 25.79, lon: -80.13, color: "#9945FF" },
};

const PURPLE = new THREE.Color("#9945FF");
const GREEN = new THREE.Color("#19FB9B");
const RIBBON_COUNT = 7;
const AUTO_ROTATE_SPEED = 0.07;
/** How far above the disc's center the focused city sits in the horizon view. */
const HORIZON_CITY_ANGLE = (62 * Math.PI) / 180;

function toVector(lat: number, lon: number, radius = 1) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** Yaw and pitch that turn the globe so `position` faces the camera. */
function facingRotation(position: THREE.Vector3) {
  return {
    yaw: -Math.atan2(position.x, position.z),
    pitch: Math.asin(position.y) * 0.55,
  };
}

const landVertexShader = /* glsl */ `
  attribute float aPhase;
  uniform float uTime;
  uniform float uSize;
  varying float vAlpha;
  varying float vScreenX;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vec3 normal = normalize(normalMatrix * position);
    float facing = dot(normal, normalize(-mvPosition.xyz));
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.3 + aPhase * 6.2831);
    vAlpha = smoothstep(0.0, 0.45, facing) * twinkle;
    gl_Position = projectionMatrix * mvPosition;
    vScreenX = normal.x;
    gl_PointSize = uSize / -mvPosition.z;
  }
`;

const landFragmentShader = /* glsl */ `
  uniform vec3 uPurple;
  uniform vec3 uGreen;
  varying float vAlpha;
  varying float vScreenX;

  void main() {
    float distanceToCenter = length(gl_PointCoord - 0.5);
    if (distanceToCenter > 0.5) discard;
    // The brand gradient stays fixed across the disc while the land turns under it.
    vec3 color = mix(uPurple, uGreen, smoothstep(-0.7, 0.7, vScreenX));
    gl_FragColor = vec4(color, vAlpha * smoothstep(0.5, 0.2, distanceToCenter));
  }
`;

const haloVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying float vScreenX;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vScreenX = vNormal.x;
  }
`;

const haloFragmentShader = /* glsl */ `
  uniform vec3 uPurple;
  uniform vec3 uGreen;
  varying vec3 vNormal;
  varying float vScreenX;

  void main() {
    float rim = pow(clamp(1.0 + dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.2);
    vec3 color = mix(uPurple, uGreen, smoothstep(-0.7, 0.7, vScreenX));
    gl_FragColor = vec4(color, rim * 0.55);
  }
`;

const ribbonVertexShader = /* glsl */ `
  varying float vProgress;

  void main() {
    vProgress = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ribbonFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOffset;
  uniform vec3 uPurple;
  uniform vec3 uGreen;
  varying float vProgress;

  void main() {
    // A pulse of light travels from Hong Kong to Miami along each ribbon.
    float head = fract(uTime * 0.16 + uOffset);
    float distanceToHead = fract(head - vProgress);
    float pulse = smoothstep(0.42, 0.0, distanceToHead);
    float ends = smoothstep(0.0, 0.05, vProgress) * smoothstep(1.0, 0.95, vProgress);
    vec3 color = mix(uGreen, uPurple, vProgress);
    gl_FragColor = vec4(color, (0.16 + 0.84 * pulse) * ends);
  }
`;

type GlobeSceneProps = {
  /** City the globe turns to face. `null` lets it rotate freely. */
  focus: GlobeCity | null;
  /**
   * `full` shows the whole globe beside the homepage copy. `horizon` zooms in
   * so the globe's edge rises behind an event hero with the focused city on it.
   */
  variant?: "full" | "horizon";
  className?: string;
  /** Called once the first frame has rendered. */
  onReady?: () => void;
  /** Called when WebGL is not available, so the caller can show a fallback. */
  onUnavailable?: () => void;
};

/**
 * Hero globe for the Accelerate homepage: land drawn as dots, a beacon on each
 * 2027 host city, and a bundle of ribbons carrying light from Hong Kong to
 * Miami. Decorative, so it is hidden from assistive technology.
 */
export function GlobeScene({
  focus,
  variant = "full",
  className,
  onReady,
  onUnavailable,
}: GlobeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef(focus);
  const callbacksRef = useRef({ onReady, onUnavailable });

  const horizon = variant === "horizon";

  focusRef.current = focus;
  callbacksRef.current = { onReady, onUnavailable };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      callbacksRef.current.onUnavailable?.();
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(resource: T) => {
      disposables.push(resource);
      return resource;
    };

    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "block h-full w-full";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0, 4.2);

    // `rig` places the globe in the frame; `globe` carries the rotation.
    const rig = new THREE.Group();
    const globe = new THREE.Group();
    rig.add(globe);
    scene.add(rig);

    const gradientUniforms = {
      uPurple: { value: PURPLE },
      uGreen: { value: GREEN },
    };

    // Opaque core so the far side of the globe stays hidden.
    globe.add(
      new THREE.Mesh(
        track(new THREE.SphereGeometry(0.992, 64, 48)),
        track(new THREE.MeshBasicMaterial({ color: 0x050208 })),
      ),
    );

    // Land dots.
    const landPoints = getLandPoints();
    const positions = new Float32Array(landPoints.length * 3);
    const phases = new Float32Array(landPoints.length);
    landPoints.forEach((point, index) => {
      toVector(point.lat, point.lon).toArray(positions, index * 3);
      phases[index] = Math.random();
    });
    const landGeometry = track(new THREE.BufferGeometry());
    landGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    landGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    const landMaterial = track(
      new THREE.ShaderMaterial({
        vertexShader: landVertexShader,
        fragmentShader: landFragmentShader,
        uniforms: {
          ...gradientUniforms,
          uTime: { value: 0 },
          uSize: { value: 1 },
        },
        transparent: true,
        depthWrite: false,
      }),
    );
    globe.add(new THREE.Points(landGeometry, landMaterial));

    // Rim light around the globe. It sits on the rig so it does not rotate.
    rig.add(
      new THREE.Mesh(
        track(new THREE.SphereGeometry(horizon ? 1.012 : 1.07, 96, 64)),
        track(
          new THREE.ShaderMaterial({
            vertexShader: haloVertexShader,
            fragmentShader: haloFragmentShader,
            uniforms: gradientUniforms,
            side: THREE.BackSide,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      ),
    );

    // City beacons: a bright core with two rings that expand and fade.
    const ringGeometry = track(new THREE.RingGeometry(0.9, 1, 48));
    const coreGeometry = track(new THREE.SphereGeometry(0.014, 16, 12));
    const beacons = (Object.keys(CITIES) as GlobeCity[]).map((key) => {
      const city = CITIES[key];
      const position = toVector(city.lat, city.lon, 1.004);
      const group = new THREE.Group();
      group.position.copy(position);
      group.lookAt(position.clone().multiplyScalar(2));
      // The horizon view magnifies the globe, so its beacons are drawn smaller.
      group.scale.setScalar(horizon ? 0.45 : 1);
      group.add(
        new THREE.Mesh(
          coreGeometry,
          track(new THREE.MeshBasicMaterial({ color: 0xffffff })),
        ),
      );
      const rings = [0, 0.5].map((phase) => {
        const material = track(
          new THREE.MeshBasicMaterial({
            color: city.color,
            transparent: true,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        const ring = new THREE.Mesh(ringGeometry, material);
        group.add(ring);
        return { ring, material, phase };
      });
      globe.add(group);
      return { key, rings };
    });

    // Ribbons along the great circle from Hong Kong to Miami. They share both
    // ends and fan out mid-route, echoing the wave lines in the Accelerate mark.
    const start = toVector(CITIES.hongKong.lat, CITIES.hongKong.lon);
    const end = toVector(CITIES.miami.lat, CITIES.miami.lon);
    const routeNormal = new THREE.Vector3()
      .crossVectors(start, end)
      .normalize();
    const routeAngle = start.angleTo(end);
    const ribbonMaterials = Array.from({ length: RIBBON_COUNT }, (_, index) => {
      const lane = index - (RIBBON_COUNT - 1) / 2;
      const curvePoints = Array.from({ length: 65 }, (_, step) => {
        const progress = step / 64;
        const arch = Math.sin(Math.PI * progress);
        return start
          .clone()
          .applyAxisAngle(routeNormal, routeAngle * progress)
          .addScaledVector(routeNormal, lane * 0.035 * arch)
          .normalize()
          .multiplyScalar(1.01 + (0.3 + Math.abs(lane) * 0.018) * arch);
      });
      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: ribbonVertexShader,
          fragmentShader: ribbonFragmentShader,
          uniforms: {
            ...gradientUniforms,
            uTime: { value: 0 },
            uOffset: { value: index / RIBBON_COUNT },
          },
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      globe.add(
        new THREE.Mesh(
          track(
            new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3(curvePoints),
              128,
              0.0036,
              6,
            ),
          ),
          material,
        ),
      );
      return material;
    });

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      const pixelRatio = Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      // Wide frames push the globe right of the copy; narrow frames sink it
      // below the copy and let the bottom edge crop it.
      if (horizon) {
        // The top of the globe crosses the upper part of the frame.
        const halfHeight =
          camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
        const scale = Math.max(2.2, camera.aspect * 1.25);
        rig.position.set(0, halfHeight * 0.5 - scale, 0);
        rig.scale.setScalar(scale);
      } else {
        const wide = camera.aspect > 1.15;
        rig.position.set(
          wide ? Math.min(camera.aspect * 0.46, 1.02) : 0,
          wide ? -0.04 : -0.5,
          0,
        );
        rig.scale.setScalar(wide ? 0.9 : 0.8);
      }
      landMaterial.uniforms.uSize!.value =
        height * pixelRatio * (horizon ? 0.036 : 0.03);
    };

    // Start on the focused city (Hong Kong, the next event, by default) so the
    // first frame needs no long spin.
    const initialCity = CITIES[focusRef.current ?? "hongKong"];
    let yaw = facingRotation(toVector(initialCity.lat, initialCity.lon)).yaw;
    let pitch = horizon
      ? (initialCity.lat * Math.PI) / 180 - HORIZON_CITY_ANGLE
      : 0.2;
    let time = 0;
    let lastFrame = performance.now();
    let frame = 0;
    let visible = true;
    let ready = false;

    const render = (now: number) => {
      frame = 0;
      const delta = Math.min((now - lastFrame) / 1000, 0.1);
      lastFrame = now;
      const still = reducedMotion.matches;
      if (!still) time += delta;

      const focused = focusRef.current;
      if (focused) {
        const city = CITIES[focused];
        const target = facingRotation(toVector(city.lat, city.lon));
        // Full view: the city sits left of center, clear of the ribbons' far
        // end. Horizon view: the city rides the visible edge of the globe.
        const targetYaw = horizon ? target.yaw : target.yaw - 0.25;
        const targetPitch = horizon
          ? (city.lat * Math.PI) / 180 - HORIZON_CITY_ANGLE
          : target.pitch;
        const turn = Math.atan2(
          Math.sin(targetYaw - yaw),
          Math.cos(targetYaw - yaw),
        );
        const ease = still ? 1 : 1 - Math.exp(-delta * 3.2);
        yaw += turn * ease;
        pitch += (targetPitch - pitch) * ease;
      } else if (!still) {
        yaw += delta * AUTO_ROTATE_SPEED;
        pitch += (0.2 - pitch) * (1 - Math.exp(-delta * 1.5));
      }

      globe.rotation.set(
        pitch + (still ? 0 : pointer.y * 0.06),
        yaw + (still ? 0 : pointer.x * 0.1),
        0,
      );

      landMaterial.uniforms.uTime!.value = time;
      for (const material of ribbonMaterials) {
        material.uniforms.uTime!.value = time;
      }
      for (const beacon of beacons) {
        const lift = focused === beacon.key ? 1.6 : 1;
        for (const { ring, material, phase } of beacon.rings) {
          const progress = (time * 0.45 + phase) % 1;
          ring.scale.setScalar((0.02 + progress * 0.085) * lift);
          material.opacity = (1 - progress) * 0.9;
        }
      }

      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        callbacksRef.current.onReady?.();
      }
      schedule();
    };

    const schedule = () => {
      if (frame === 0 && visible && !document.hidden) {
        frame = requestAnimationFrame(render);
      }
    };
    const resume = () => {
      lastFrame = performance.now();
      schedule();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      resume();
    });
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) resume();
    });
    intersectionObserver.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", resume);
    reducedMotion.addEventListener("change", resume);

    resize();
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", resume);
      reducedMotion.removeEventListener("change", resume);
      for (const resource of disposables) resource.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [horizon]);

  return <div ref={containerRef} className={className} />;
}
