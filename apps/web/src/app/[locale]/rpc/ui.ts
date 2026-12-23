/** Dark-surface skins for the shared `@workspace/ui` Button on the RPC page. */
export const rpcFocus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white focus-visible:ring-0";

const pill = "rounded-full font-normal shadow-none";

export const rpcButton = {
  outline: `${pill} border border-white/[0.28] !bg-transparent text-white hover:border-white/60 hover:text-white hover:!bg-white/[0.06] ${rpcFocus}`,
  solid: `${pill} border border-white !bg-white text-black hover:!bg-white/90 hover:text-black ${rpcFocus}`,
  link: `h-auto rounded-none !bg-transparent p-0 font-normal text-white underline underline-offset-4 hover:text-nd-highlight-green ${rpcFocus}`,
} as const;
