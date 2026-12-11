"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { getImagePath } from "@/config";

/** Number of mask samples per pixel along the trail. */
const STEPS = 40;
/** Scroll speed, in pixels per second, at which the trail is fully stretched. */
const FULL_SPEED = 2600;

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform sampler2D uMask;
  uniform vec4 uRect;
  uniform vec2 uDirection;
  uniform vec2 uResolution;
  uniform float uLength;
  uniform float uTime;
  uniform float uFlip;
  uniform float uOpacity;
  uniform vec3 uNear;
  uniform vec3 uFar;
  varying vec2 vUv;

  float hash(vec2 point) {
    return fract(sin(dot(point, vec2(12.9898, 78.233))) * 43758.5453);
  }

  // Coverage of the source artwork at a point given in pixels.
  float mask(vec2 point) {
    vec2 local = (point - uRect.xy) / uRect.zw;
    if (local.x < 0.0 || local.x > 1.0 || local.y < 0.0 || local.y > 1.0) {
      return 0.0;
    }
    local.x = mix(local.x, 1.0 - local.x, uFlip);
    return texture2D(uMask, local).a;
  }

  void main() {
    vec2 point = vUv * uResolution;

    // The march runs from this pixel to the far end of its trail. If the box
    // around that path misses the artwork, no step can land on it.
    vec2 reach = point - uDirection * uLength;
    vec2 low = min(point, reach);
    vec2 high = max(point, reach);
    if (
      high.x < uRect.x || low.x > uRect.x + uRect.z ||
      high.y < uRect.y || low.y > uRect.y + uRect.w
    ) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float jitter = hash(gl_FragCoord.xy);

    // Walk back toward the artwork. The first hit gives this pixel's distance
    // along the trail, from 0 at the artwork to 1 at the trail's tip.
    float distanceAlong = -1.0;
    for (int index = 1; index <= ${STEPS}; index++) {
      float progress = (float(index) - jitter * 0.6) / float(${STEPS});
      if (mask(point - uDirection * uLength * progress) > 0.5) {
        distanceAlong = progress;
        break;
      }
    }

    if (distanceAlong < 0.0 || mask(point) > 0.5) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Stepped bands crossed by lanes, like the checkered shadow of the
    // Accelerate mark. Cells drop out toward the tip and stream outward.
    vec2 across = vec2(-uDirection.y, uDirection.x);
    float cell = max(uResolution.y * 0.011, 5.0);
    float band = floor((distanceAlong * uLength) / cell - uTime * 2.2);
    float lane = floor(dot(point, across) / cell);
    float checker = mod(band + lane, 2.0);
    float keep = step(distanceAlong * 1.5 - 0.14, checker + hash(vec2(band, lane)) * 0.35);

    vec3 color = mix(uNear, uFar, smoothstep(0.0, 0.85, distanceAlong));
    // Slightly translucent at the artwork so stacked trails do not form a slab.
    float alpha = keep * pow(1.0 - distanceAlong, 0.55) * uOpacity *
      (0.45 + 0.55 * smoothstep(0.0, 0.3, distanceAlong));
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

type StreakFieldProps = {
  /** Image element the trails extend from. Its box is measured every frame. */
  target: RefObject<HTMLElement | null>;
  /** The target's artwork, as a path under `public/`. */
  maskSrc: string;
  /**
   * Which pixels cast a trail: `alpha` uses everything opaque, `white` only
   * the white parts (the letters of the Accelerate mark, not its drawn shadow).
   */
  maskMode?: "alpha" | "white";
  /** Set when the target is mirrored horizontally with a CSS transform. */
  flipX?: boolean;
  /** Direction the trails point, in screen space with y up. */
  direction?: [number, number];
  /** Trail length at rest, as a fraction of the canvas height. */
  restLength?: number;
  /** Extra length at full scroll speed, as a fraction of the canvas height. */
  speedLength?: number;
  /** Trail color at the artwork and at the tip. */
  colors?: [string, string];
  opacity?: number;
  className?: string;
};

/**
 * Live speed trails for a piece of brand artwork. The trail is extruded from
 * the artwork in a shader, rests at a short length, and stretches with scroll
 * speed, so the page itself accelerates. Decorative: the artwork stays in the
 * DOM, and this layer simply does not render without WebGL.
 */
export function StreakField({
  target,
  maskSrc,
  maskMode = "alpha",
  flipX = false,
  direction = [-0.9, -0.44],
  restLength = 0.09,
  speedLength = 0.55,
  colors = ["#9945FF", "#19FB9B"],
  opacity = 1,
  className,
}: StreakFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [directionX, directionY] = direction;
  const [nearColor, farColor] = colors;
  // Settings are read every frame, so changing them never rebuilds the scene.
  const settingsRef = useRef({ restLength, speedLength });
  settingsRef.current = { restLength, speedLength };
  const sceneRef = useRef<{
    uniforms: Record<string, THREE.IUniform>;
    loadMask: (source: string, mode: "alpha" | "white") => void;
    invalidate: () => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "block h-full w-full";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const geometry = new THREE.PlaneGeometry(2, 2);
    const maskTexture = new THREE.Texture();
    const uniforms = {
      uMask: { value: maskTexture },
      uRect: { value: new THREE.Vector4(0, 0, 1, 1) },
      uDirection: {
        value: new THREE.Vector2(directionX, directionY).normalize(),
      },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uLength: { value: 0 },
      uTime: { value: 0 },
      uFlip: { value: flipX ? 1 : 0 },
      uOpacity: { value: opacity },
      uNear: { value: new THREE.Color(nearColor) },
      uFar: { value: new THREE.Color(farColor) },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthTest: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    scene.add(new THREE.Mesh(geometry, material));

    // Under reduced motion the trail holds still, so a frame is drawn only
    // when it would differ from the last one. This describes the last frame
    // drawn; clearing it forces the next one.
    let drawn = "";
    const invalidate = () => {
      drawn = "";
    };

    // Rasterize artwork into an alpha mask. A newer request supersedes an
    // older one that is still loading.
    let maskAspect = 1;
    let maskReady = false;
    let disposed = false;
    let maskRequest = 0;
    const loadMask = (source: string, mode: "alpha" | "white") => {
      const request = ++maskRequest;
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        if (disposed || request !== maskRequest) return;
        const width = 1024;
        const height = Math.max(
          1,
          Math.round((width * image.naturalHeight) / image.naturalWidth),
        );
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) return;
        context.drawImage(image, 0, 0, width, height);
        if (mode === "white") {
          const pixels = context.getImageData(0, 0, width, height);
          const data = pixels.data;
          for (let index = 0; index < data.length; index += 4) {
            const white = Math.min(
              data[index]!,
              data[index + 1]!,
              data[index + 2]!,
            );
            if (white <= 200) data[index + 3] = 0;
          }
          context.putImageData(pixels, 0, 0);
        }
        maskTexture.image = canvas;
        maskTexture.minFilter = THREE.LinearFilter;
        maskTexture.magFilter = THREE.LinearFilter;
        maskTexture.generateMipmaps = false;
        maskTexture.needsUpdate = true;
        maskAspect = width / height;
        // New artwork arrives the way the page does: stretched, then settling.
        if (maskReady && !reducedMotion.matches) intro = 1;
        maskReady = true;
        invalidate();
        resume();
      };
      image.src = getImagePath(source);
    };
    sceneRef.current = { uniforms, loadMask, invalidate };

    let pixelRatio = 1;
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      // The trail is blocky by design, so one sample per CSS pixel is enough
      // and keeps the per-pixel march cheap on high-density screens.
      pixelRatio = Math.min(window.devicePixelRatio, 1);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width * pixelRatio, height * pixelRatio);
      // Resizing clears the canvas.
      invalidate();
    };

    let lastScroll = window.scrollY;
    let lastFrame = performance.now();
    let speed = 0;
    // The trail arrives fully stretched and settles: the page's one entrance.
    let intro = reducedMotion.matches ? 0 : 1;
    let time = 0;
    let frame = 0;
    let visible = true;

    const render = (now: number) => {
      frame = 0;
      const delta = Math.min(Math.max((now - lastFrame) / 1000, 0.001), 0.1);
      lastFrame = now;
      const still = reducedMotion.matches;

      const scroll = window.scrollY;
      const scrollSpeed = Math.abs(scroll - lastScroll) / delta;
      lastScroll = scroll;
      const targetSpeed = still ? 0 : Math.min(scrollSpeed / FULL_SPEED, 1);
      // Rise quickly, fall back slowly, so a flick leaves a lingering streak.
      const ease = 1 - Math.exp(-delta * (targetSpeed > speed ? 14 : 2.6));
      speed += (targetSpeed - speed) * ease;
      intro *= Math.exp(-delta * 2.4);
      if (!still) time += delta;

      const element = target.current;
      if (maskReady && element) {
        const bounds = container.getBoundingClientRect();
        const box = element.getBoundingClientRect();
        // The artwork is drawn with object-fit: contain inside its box.
        const scale = Math.min(box.width / maskAspect, box.height);
        const drawnWidth = scale * maskAspect;
        const drawnHeight = scale;
        const left = box.left + (box.width - drawnWidth) / 2 - bounds.left;
        const top = box.top + (box.height - drawnHeight) / 2 - bounds.top;
        uniforms.uRect.value.set(
          left * pixelRatio,
          (bounds.height - top - drawnHeight) * pixelRatio,
          drawnWidth * pixelRatio,
          drawnHeight * pixelRatio,
        );
        const settings = settingsRef.current;
        const length =
          settings.restLength *
            (1 + (still ? 0 : Math.sin(time * 0.9) * 0.12)) +
          settings.speedLength * Math.max(speed, intro);
        uniforms.uLength.value = length * bounds.height * pixelRatio;
        uniforms.uTime.value = time;
        // The measuring above is cheap; the per-pixel march is not.
        const frameKey = still
          ? `${uniforms.uRect.value.toArray().join(",")}|${uniforms.uLength.value}`
          : "";
        if (!still || frameKey !== drawn) {
          renderer.render(scene, camera);
          drawn = frameKey;
        }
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
      lastScroll = window.scrollY;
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
    document.addEventListener("visibilitychange", resume);
    reducedMotion.addEventListener("change", resume);
    // A restored context comes back with an empty canvas.
    const onContextLost = (event: Event) => event.preventDefault();
    const onContextRestored = () => {
      maskTexture.needsUpdate = true;
      invalidate();
      resume();
    };
    const canvas = renderer.domElement;
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    resize();
    schedule();

    return () => {
      disposed = true;
      sceneRef.current = null;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", resume);
      reducedMotion.removeEventListener("change", resume);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      geometry.dispose();
      material.dispose();
      maskTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Mask and appearance are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  useEffect(() => {
    sceneRef.current?.loadMask(maskSrc, maskMode);
  }, [maskSrc, maskMode]);

  useEffect(() => {
    const uniforms = sceneRef.current?.uniforms;
    if (!uniforms) return;
    uniforms.uFlip!.value = flipX ? 1 : 0;
    uniforms.uOpacity!.value = opacity;
    (uniforms.uDirection!.value as THREE.Vector2)
      .set(directionX, directionY)
      .normalize();
    (uniforms.uNear!.value as THREE.Color).set(nearColor);
    (uniforms.uFar!.value as THREE.Color).set(farColor);
    sceneRef.current?.invalidate();
  }, [flipX, opacity, directionX, directionY, nearColor, farColor]);

  return <div ref={containerRef} className={className} />;
}
