/**
 * The six WASI calls the in-browser chain imports (see scripts/build-svm.ts,
 * which prints them): the clock for the runtime's metrics, random bytes,
 * console output for panics, and an empty environment. Browsers and Node both
 * have what they need, so the same shim runs in the page and the smoke test.
 */
const SUCCESS = 0;

export function wasiImports(
  memory: () => WebAssembly.Memory,
): WebAssembly.Imports {
  const view = () => new DataView(memory().buffer);
  const decoder = new TextDecoder();
  const pending: Record<number, string> = { 1: "", 2: "" };

  return {
    wasi_snapshot_preview1: {
      environ_sizes_get: (count: number, size: number) => {
        view().setUint32(count, 0, true);
        view().setUint32(size, 0, true);
        return SUCCESS;
      },
      environ_get: () => SUCCESS,
      clock_time_get: (id: number, _precision: bigint, out: number) => {
        // 0 = realtime, otherwise monotonic; both in nanoseconds.
        const ms = id === 0 ? Date.now() : performance.now();
        view().setBigUint64(out, BigInt(Math.round(ms * 1e6)), true);
        return SUCCESS;
      },
      random_get: (ptr: number, len: number) => {
        for (let off = 0; off < len; off += 65536) {
          crypto.getRandomValues(
            new Uint8Array(
              memory().buffer,
              ptr + off,
              Math.min(65536, len - off),
            ),
          );
        }
        return SUCCESS;
      },
      fd_write: (
        fd: number,
        iovs: number,
        iovsLen: number,
        written: number,
      ) => {
        const v = view();
        let total = 0;
        let text = "";
        for (let i = 0; i < iovsLen; i++) {
          const ptr = v.getUint32(iovs + i * 8, true);
          const len = v.getUint32(iovs + i * 8 + 4, true);
          text += decoder.decode(new Uint8Array(memory().buffer, ptr, len));
          total += len;
        }
        v.setUint32(written, total, true);
        if (fd === 1 || fd === 2) {
          const lines = (pending[fd] + text).split("\n");
          pending[fd] = lines.pop() ?? "";
          for (const line of lines)
            (fd === 2 ? console.error : console.log)(`[svm] ${line}`);
        }
        return SUCCESS;
      },
      proc_exit: (code: number) => {
        throw new Error(`The in-browser chain exited (code ${code})`);
      },
    },
  };
}
