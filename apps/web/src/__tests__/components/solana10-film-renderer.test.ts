import { afterEach, expect, it, vi } from "vitest";
import { createFilmRenderer } from "@/components/solana-1-0/filmRenderer";

const { render } = vi.hoisted(() => ({ render: vi.fn() }));
vi.mock("three", async (importOriginal) => ({
  ...(await importOriginal<typeof import("three")>()),
  WebGLRenderer: class {
    setClearColor() {}
    setPixelRatio() {}
    setSize() {}
    setRenderTarget() {}
    clear() {}
    render = render;
    dispose() {}
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  render.mockClear();
});

it.each([390, 1440])(
  "fades a paused cut without moving its cloud and restarts on scroll at %ipx",
  (width) => {
    let now = 0;
    let nextFrame: FrameRequestCallback;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      nextFrame = callback;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    const canvas = document.createElement("canvas");
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      width,
      height: 844,
    } as DOMRect);
    const film = createFilmRenderer(canvas);
    const frame = () => {
      now += 1000 / 30;
      nextFrame(now);
      const post = render.mock.calls.at(-1)![0].children[0].material.uniforms;
      const cloud =
        render.mock.calls.at(-2)![0].children[0].children[0].material.uniforms;
      return { glitch: post.uGlitch.value, mix: cloud.uMix.value };
    };
    try {
      film.setRunning(true);
      frame();
      film.setScene(0.5);
      expect(frame().glitch).toBeGreaterThan(0);
      // Layout updates can repeat the same position while the visitor reads.
      let settled = frame();
      for (let i = 0; i < 90; i++) {
        film.setScene(0.5);
        settled = frame();
      }
      expect(settled.mix).toBe(0.5);
      expect(settled.glitch).toBe(0);
      film.setScene(0.4);
      expect(frame().glitch).toBeGreaterThan(0);
    } finally {
      film.dispose();
    }
  },
);
