import React from "react";

/**
 * Byte-layout and failure-trace diagrams for the Larger Transaction Sizes
 * upgrade article.
 *
 * Each diagram is hand-drawn SVG rather than an uploaded image so that it stays
 * diffable in review, scales without artifacts, and inherits its body color
 * from `currentColor`. Colors are literal rather than CSS custom properties
 * because the upgrades article template renders on a permanently dark surface.
 *
 * Chosen through the UpgradeDiagram Keystatic block and rendered through the
 * matching MDX component in `./mdx-components.tsx`.
 */

/** Inline monospace run, matching the accent used for `code` in article prose. */
function Mono({ children }: { children: React.ReactNode }) {
  return (
    <code className="font-mono text-[0.9em] text-[#14F195]">{children}</code>
  );
}

/**
 * Shared diagram frame: horizontal scroll on narrow viewports so labels stay
 * legible instead of shrinking with the viewport, plus a caption.
 *
 * @param minWidth - Width in px below which the frame scrolls rather than scaling down.
 */
function Figure({
  caption,
  children,
  minWidth,
}: {
  caption: React.ReactNode;
  children: React.ReactNode;
  minWidth: number;
}) {
  return (
    <figure className="mb-8 mt-2">
      <div className="overflow-x-auto rounded-lg border border-white/10 bg-white/[0.02] p-4 md:p-6">
        <div style={{ minWidth }} className="text-gray-300">
          {children}
        </div>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-gray-400">
        {caption}
      </figcaption>
    </figure>
  );
}

export function TxWireLayout() {
  return (
    <Figure
      caption={
        <>
          v1 puts <Mono>0x81</Mono> at byte 0 and appends signatures last with
          no length prefix — the count is implied by the header. The config mask
          and its values are new.
        </>
      }
      minWidth={700}
    >
      <svg
        viewBox="0 0 900 330"
        role="img"
        aria-label="Byte layout of legacy, v0 and v1 transactions compared. Legacy and v0 begin with a length-prefixed signature array; v1 begins with the version byte 0x81 and places its signatures last, adding a config mask field."
      >
        <defs>
          <marker
            id="tick"
            markerWidth="6"
            markerHeight="6"
            refX="3"
            refY="3"
            orient="auto"
          >
            <polygon points="0,0 6,3 0,6" fill="currentColor" />
          </marker>
        </defs>

        {/* byte 0 pointer */}
        <text
          x="110"
          y="22"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          fill="currentColor"
          opacity=".62"
        >
          byte 0
        </text>
        <line
          x1="112"
          y1="28"
          x2="112"
          y2="292"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 4"
          opacity=".28"
        />

        {/* ============ LEGACY ============ */}
        <text
          x="0"
          y="66"
          fontFamily="ui-monospace, monospace"
          fontSize="12"
          fontWeight="600"
          fill="currentColor"
        >
          legacy
        </text>
        <g
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          textAnchor="middle"
        >
          <rect
            x="110"
            y="46"
            width="180"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="200" y="70" fill="currentColor">
            Signatures
          </text>
          <rect
            x="290"
            y="46"
            width="70"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="325" y="70" fill="currentColor">
            Header
          </text>
          <rect
            x="360"
            y="46"
            width="130"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="425" y="70" fill="currentColor">
            Blockhash
          </text>
          <rect
            x="490"
            y="46"
            width="190"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="585" y="70" fill="currentColor">
            Accounts
          </text>
          <rect
            x="680"
            y="46"
            width="200"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="780" y="70" fill="currentColor">
            Instructions
          </text>
        </g>

        {/* ============ V0 ============ */}
        <text
          x="0"
          y="166"
          fontFamily="ui-monospace, monospace"
          fontSize="12"
          fontWeight="600"
          fill="currentColor"
        >
          v0
        </text>
        <g
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          textAnchor="middle"
        >
          <rect
            x="110"
            y="146"
            width="170"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="195" y="170" fill="currentColor">
            Signatures
          </text>
          <rect
            x="280"
            y="146"
            width="40"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="300" y="170" fill="currentColor">
            0x80
          </text>
          <rect
            x="320"
            y="146"
            width="60"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="350" y="170" fill="currentColor">
            Hdr
          </text>
          <rect
            x="380"
            y="146"
            width="110"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="435" y="170" fill="currentColor">
            Blockhash
          </text>
          <rect
            x="490"
            y="146"
            width="160"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="570" y="170" fill="currentColor">
            Accounts
          </text>
          <rect
            x="650"
            y="146"
            width="150"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="725" y="170" fill="currentColor">
            Instructions
          </text>
          <rect
            x="800"
            y="146"
            width="80"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="840" y="170" fill="currentColor">
            ALTs
          </text>
        </g>

        {/* ============ V1 ============ */}
        <text
          x="0"
          y="266"
          fontFamily="ui-monospace, monospace"
          fontSize="12"
          fontWeight="600"
          fill="#14F195"
        >
          v1
        </text>
        <g
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          textAnchor="middle"
        >
          <rect
            x="110"
            y="246"
            width="40"
            height="38"
            rx="3"
            fill="#14F195"
            stroke="#14F195"
          />
          <text x="130" y="270" fill="#161A20" fontWeight="700">
            0x81
          </text>
          <rect
            x="150"
            y="246"
            width="55"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#14F195"
          />
          <text x="177" y="270" fill="currentColor">
            Hdr
          </text>
          <rect
            x="205"
            y="246"
            width="80"
            height="38"
            rx="3"
            fill="#0F2E24"
            stroke="#14F195"
          />
          <text x="245" y="270" fill="currentColor">
            Mask
          </text>
          <rect
            x="285"
            y="246"
            width="110"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#14F195"
          />
          <text x="340" y="270" fill="currentColor">
            Lifetime
          </text>
          <rect
            x="395"
            y="246"
            width="55"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#14F195"
          />
          <text x="422" y="270" fill="currentColor">
            Cnts
          </text>
          <rect
            x="450"
            y="246"
            width="140"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#14F195"
          />
          <text x="520" y="270" fill="currentColor">
            Addresses
          </text>
          <rect
            x="590"
            y="246"
            width="90"
            height="38"
            rx="3"
            fill="#0F2E24"
            stroke="#14F195"
          />
          <text x="635" y="270" fill="currentColor">
            Values
          </text>
          <rect
            x="680"
            y="246"
            width="90"
            height="38"
            rx="3"
            fill="#1D222A"
            stroke="#14F195"
          />
          <text x="725" y="270" fill="currentColor">
            Ix
          </text>
          <rect
            x="770"
            y="246"
            width="110"
            height="38"
            rx="3"
            fill="#14F195"
            stroke="#14F195"
          />
          <text x="825" y="270" fill="#161A20" fontWeight="700">
            Signatures
          </text>
        </g>

        {/* annotation: signatures moved */}
        <path
          d="M 195 190 C 195 216, 825 214, 825 240"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.3"
          strokeDasharray="4 4"
          markerEnd="url(#tick)"
          opacity=".85"
        />
        <text
          x="510"
          y="228"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          textAnchor="middle"
          fill="#14F195"
        >
          signatures move to the tail &mdash; no length prefix
        </text>

        {/* annotation: config */}
        <text
          x="245"
          y="306"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          textAnchor="middle"
          fill="currentColor"
          opacity=".7"
        >
          u32 bitmask
        </text>
        <text
          x="635"
          y="306"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          textAnchor="middle"
          fill="currentColor"
          opacity=".7"
        >
          fixed-width values
        </text>
      </svg>
    </Figure>
  );
}

export function PqTxV2Layout() {
  const mono = "ui-monospace, monospace";
  const messageFields = [
    { x: 150, w: 55, label: "Hdr" },
    { x: 205, w: 60, label: "Mask" },
    { x: 265, w: 90, label: "Lifetime" },
    { x: 355, w: 50, label: "Cnts" },
    { x: 405, w: 130, label: "Addresses" },
    { x: 535, w: 70, label: "Values" },
    { x: 605, w: 75, label: "Ix" },
  ];
  const rows = [
    { y: 46, name: "v1", version: "0x81", signatures: "Signatures", v2: false },
    {
      y: 126,
      name: "v2",
      version: "0x82",
      signatures: "TypedSignatures",
      v2: true,
    },
  ];

  return (
    <Figure
      caption={
        <>
          v2 changes two things from v1: the version byte is <Mono>0x82</Mono>,
          and each signature starts with a scheme byte. Every other field is
          encoded as in v1. Below, one signer drawn to scale against the
          8192-byte limit proposed in SIMD-0742, with today&apos;s 4096-byte
          limit marked. The scheme and bump bytes are widened to stay visible.
        </>
      }
      minWidth={700}
    >
      <svg
        viewBox="0 0 900 372"
        role="img"
        aria-label="Byte layout of v1 and v2 transactions compared. Both carry the same message fields. v2 changes the version byte from 0x81 to 0x82 and replaces the Ed25519-only signatures with typed signatures that each start with a scheme byte. Drawn to scale against the 8192-byte limit proposed in SIMD-0742, with today's 4096-byte limit marked and the scheme and bump bytes widened to stay visible: an Ed25519 typed signature takes 65 bytes; an ML-DSA-44 typed signature takes 3734 bytes, made of a 1-byte scheme, a 1-byte bump, a 1312-byte public key and a 2420-byte signature, leaving 362 bytes for the message under the 4096-byte limit and 4458 bytes under 8192."
      >
        <text
          x="110"
          y="22"
          fontFamily={mono}
          fontSize="10.5"
          fill="currentColor"
          opacity=".62"
        >
          byte 0
        </text>
        <line
          x1="112"
          y1="28"
          x2="112"
          y2="170"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 4"
          opacity=".28"
        />

        {rows.map((row) => {
          const stroke = row.v2 ? "#14F195" : "#79828F";
          return (
            <g key={row.name}>
              <text
                x="0"
                y={row.y + 20}
                fontFamily={mono}
                fontSize="12"
                fontWeight="600"
                fill={row.v2 ? "#14F195" : "currentColor"}
              >
                {row.name}
              </text>
              <g fontFamily={mono} fontSize="10.5" textAnchor="middle">
                <rect
                  x="110"
                  y={row.y}
                  width="40"
                  height="38"
                  rx="3"
                  fill={row.v2 ? "#14F195" : "#1D222A"}
                  stroke={stroke}
                />
                <text
                  x="130"
                  y={row.y + 24}
                  fill={row.v2 ? "#161A20" : "currentColor"}
                  fontWeight={row.v2 ? "700" : undefined}
                >
                  {row.version}
                </text>
                {messageFields.map((field) => (
                  <g key={field.label}>
                    <rect
                      x={field.x}
                      y={row.y}
                      width={field.w}
                      height="38"
                      rx="3"
                      fill="#1D222A"
                      stroke="#79828F"
                    />
                    <text
                      x={field.x + field.w / 2}
                      y={row.y + 24}
                      fill="currentColor"
                    >
                      {field.label}
                    </text>
                  </g>
                ))}
                <rect
                  x="680"
                  y={row.y}
                  width="200"
                  height="38"
                  rx="3"
                  fill={row.v2 ? "#14F195" : "#1D222A"}
                  stroke={stroke}
                />
                <text
                  x="780"
                  y={row.y + 24}
                  fill={row.v2 ? "#161A20" : "currentColor"}
                  fontWeight={row.v2 ? "700" : undefined}
                >
                  {row.signatures}
                </text>
              </g>
            </g>
          );
        })}

        <g
          fontFamily={mono}
          fontSize="10"
          textAnchor="middle"
          fill="currentColor"
        >
          <text x="780" y="102" opacity=".7">
            Ed25519 only, 64 B each
          </text>
          <path
            d="M 152 172 V 180 H 678 V 172"
            fill="none"
            stroke="currentColor"
            opacity=".45"
          />
          <text x="415" y="196" opacity=".7">
            unchanged from v1
          </text>
          <path
            d="M 682 172 V 180 H 878 V 172"
            fill="none"
            stroke="#14F195"
            opacity=".85"
          />
          <text x="780" y="196" fill="#14F195">
            scheme byte first, one per signer
          </text>
        </g>

        {/* 770px spans the 8192-byte limit, so 4096 bytes falls at x=495.
            Prefix slivers are widened to stay visible and taken out of the
            next box, so each total and remainder stays to scale. */}
        <g fontFamily={mono} fontSize="10.5" fill="currentColor" opacity=".62">
          <text x="110" y="240">
            one signer, to scale; prefix bytes widened
          </text>
          <text x="495" y="240" textAnchor="middle">
            4096 B today
          </text>
          <text x="880" y="240" textAnchor="end">
            8192 B, SIMD-0742
          </text>
        </g>

        {[
          { y: 256, name: "Ed25519", v2: false },
          { y: 316, name: "ML-DSA-44", v2: true },
        ].map((row) => (
          <g key={row.name}>
            <text
              x="0"
              y={row.y + 19}
              fontFamily={mono}
              fontSize="12"
              fontWeight="600"
              fill={row.v2 ? "#14F195" : "currentColor"}
            >
              {row.name}
            </text>
            <rect
              x="110"
              y={row.y}
              width="770"
              height="30"
              rx="3"
              fill="none"
              stroke="currentColor"
              strokeDasharray="4 4"
              opacity=".35"
            />
          </g>
        ))}

        <rect x="110" y="256" width="2" height="30" fill="#14F195" />
        <rect
          x="112"
          y="256"
          width="4"
          height="30"
          fill="#1D222A"
          stroke="#79828F"
        />
        <text
          x="124"
          y="275"
          fontFamily={mono}
          fontSize="10"
          fill="currentColor"
        >
          65 B: scheme + signature
        </text>

        <rect x="110" y="316" width="3" height="30" fill="#14F195" />
        <g fontFamily={mono} fontSize="10" textAnchor="middle">
          <rect
            x="113"
            y="316"
            width="121"
            height="30"
            fill="#1D222A"
            stroke="#14F195"
          />
          <text x="173.5" y="335" fill="currentColor">
            public key 1312 B
          </text>
          <rect
            x="234"
            y="316"
            width="227"
            height="30"
            fill="#0F2E24"
            stroke="#14F195"
          />
          <text x="347.5" y="335" fill="currentColor">
            signature 2420 B
          </text>
          <text x="687.5" y="335" fill="currentColor" opacity=".7">
            4458 B left for the message
          </text>
        </g>

        <line
          x1="495"
          y1="248"
          x2="495"
          y2="352"
          stroke="currentColor"
          strokeDasharray="3 3"
          opacity=".5"
        />
        <g fontFamily={mono} fontSize="10" fill="currentColor" opacity=".7">
          <text x="110" y="364">
            scheme + bump 2 B
          </text>
          <text x="478" y="364" textAnchor="middle">
            362 B at 4096 B
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function TxSimulationTrace() {
  return (
    <Figure
      caption={
        <>
          The fee payer is collected first and its size is always greater than
          zero, so a v1 transaction with an empty config dies on the very first
          account it tries to load.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 250"
        role="img"
        aria-label="Trace of a v1 transaction simulation with an empty config. Sanitization, the feature gate, and fee calculation all pass. Account loading fails on the fee payer, the very first account, because the requested loaded accounts data size limit is zero. The result is a fees-only outcome returning MaxLoadedAccountsDataSizeExceeded with an empty log array."
      >
        <defs>
          <marker
            id="ar4"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
          <marker
            id="ar4w"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="#FF8080" />
          </marker>
        </defs>

        <g
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          textAnchor="middle"
        >
          {/* passing stages */}
          <rect
            x="10"
            y="52"
            width="128"
            height="46"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text x="74" y="72" fill="currentColor">
            sanitize
          </text>
          <text x="74" y="87" fill="#14F195" fontSize="9.5">
            passes
          </text>

          <rect
            x="168"
            y="52"
            width="128"
            height="46"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text x="232" y="72" fill="currentColor">
            feature gate
          </text>
          <text x="232" y="87" fill="#14F195" fontSize="9.5">
            passes
          </text>

          <rect
            x="326"
            y="52"
            width="128"
            height="46"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text x="390" y="72" fill="currentColor">
            fee calc
          </text>
          <text x="390" y="87" fill="#14F195" fontSize="9.5">
            passes
          </text>

          {/* the failure */}
          <rect
            x="484"
            y="52"
            width="150"
            height="46"
            rx="4"
            fill="#331A1A"
            stroke="#FF8080"
            strokeWidth="1.5"
          />
          <text x="559" y="72" fill="currentColor" fontWeight="600">
            account loading
          </text>
          <text x="559" y="87" fill="#FF8080" fontSize="9.5">
            fails here
          </text>

          <rect
            x="664"
            y="52"
            width="128"
            height="46"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text x="728" y="72" fill="currentColor">
            execution
          </text>
          <text x="728" y="87" fill="currentColor" fontSize="9.5" opacity=".55">
            never reached
          </text>
        </g>

        <path
          d="M 142 75 L 162 75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          markerEnd="url(#ar4)"
        />
        <path
          d="M 300 75 L 320 75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          markerEnd="url(#ar4)"
        />
        <path
          d="M 458 75 L 478 75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          markerEnd="url(#ar4)"
        />
        <path
          d="M 638 75 L 658 75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeDasharray="3 4"
          opacity=".4"
        />

        {/* why it fails */}
        <path
          d="M 559 104 L 559 132"
          fill="none"
          stroke="#FF8080"
          strokeWidth="1.3"
          markerEnd="url(#ar4w)"
        />
        <rect
          x="404"
          y="136"
          width="310"
          height="56"
          rx="4"
          fill="#161A20"
          stroke="#FF8080"
        />
        <text
          x="418"
          y="156"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="currentColor"
        >
          fee payer is collected first, and its size
        </text>
        <text
          x="418"
          y="170"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="currentColor"
        >
          is always &gt; 0. Requested limit is 0.
        </text>
        <text
          x="418"
          y="185"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#FF8080"
          fontWeight="600"
        >
          dies on the very first account
        </text>

        {/* response */}
        <rect
          x="10"
          y="136"
          width="360"
          height="96"
          rx="4"
          fill="#1D222A"
          stroke="#272D36"
        />
        <text
          x="24"
          y="156"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="currentColor"
          opacity=".6"
        >
          what comes back
        </text>
        <text
          x="24"
          y="175"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#FF8080"
        >
          err: "MaxLoadedAccountsDataSizeExceeded"
        </text>
        <text
          x="24"
          y="191"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="currentColor"
        >
          logs: []
        </text>
        <text
          x="24"
          y="207"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="currentColor"
        >
          unitsConsumed: 0
        </text>
        <text
          x="24"
          y="223"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="currentColor"
        >
          loadedAccountsDataSize: 0
        </text>
      </svg>
    </Figure>
  );
}

export function TxAccountBytes() {
  return (
    <Figure
      caption={
        <>
          A SOL transfer seeding a brand-new wallet. Loading happens before
          execution, so the recipient is still absent at estimate time. The
          check is <Mono>&gt;</Mono> rather than <Mono>&gt;=</Mono>, so 149
          lands exactly on the limit and passes.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 236"
        role="img"
        aria-label="Running total of loaded account bytes for a SOL transfer seeding a new wallet. At estimate time the recipient does not exist and is charged zero, giving a total of 149 bytes which becomes the transaction's limit. On replay the recipient exists and is charged 64 bytes, pushing the total to 213 and crossing the limit while loading the System program."
      >
        <defs>
          <marker
            id="ar5"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="#FF8080" />
          </marker>
        </defs>

        {/* limit line */}
        <line
          x1="597"
          y1="34"
          x2="597"
          y2="196"
          stroke="#FF8080"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
        <text
          x="602"
          y="28"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          fill="#FF8080"
          fontWeight="600"
        >
          limit written by the estimator: 149
        </text>

        {/* ROW 1 : estimate */}
        <text
          x="10"
          y="72"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          fill="currentColor"
          fontWeight="600"
        >
          at estimate
        </text>
        <text
          x="10"
          y="87"
          fontFamily="ui-monospace, monospace"
          fontSize="9.5"
          fill="currentColor"
          opacity=".6"
        >
          recipient absent
        </text>

        <g
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          textAnchor="middle"
        >
          <rect
            x="180"
            y="52"
            width="179"
            height="34"
            rx="2"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="269" y="73" fill="currentColor">
            fee payer &middot; 64
          </text>
          <rect
            x="359"
            y="52"
            width="238"
            height="34"
            rx="2"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="478" y="73" fill="currentColor">
            System program &middot; 85
          </text>
        </g>
        <text
          x="359"
          y="46"
          fontFamily="ui-monospace, monospace"
          fontSize="9.5"
          textAnchor="middle"
          fill="#14F195"
        >
          recipient &middot; 0
        </text>
        <text
          x="612"
          y="73"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          fill="#14F195"
          fontWeight="600"
        >
          149 &nbsp;lands exactly on the limit &mdash; passes
        </text>

        {/* ROW 2 : replay */}
        <text
          x="10"
          y="152"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          fill="currentColor"
          fontWeight="600"
        >
          on replay
        </text>
        <text
          x="10"
          y="167"
          fontFamily="ui-monospace, monospace"
          fontSize="9.5"
          fill="currentColor"
          opacity=".6"
        >
          recipient now exists
        </text>

        <g
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          textAnchor="middle"
        >
          <rect
            x="180"
            y="132"
            width="179"
            height="34"
            rx="2"
            fill="#1D222A"
            stroke="#79828F"
          />
          <text x="269" y="153" fill="currentColor">
            fee payer &middot; 64
          </text>
          <rect
            x="359"
            y="132"
            width="179"
            height="34"
            rx="2"
            fill="#0F2E24"
            stroke="#14F195"
          />
          <text x="448" y="153" fill="currentColor">
            recipient &middot; 64
          </text>
          <rect
            x="538"
            y="132"
            width="238"
            height="34"
            rx="2"
            fill="#331A1A"
            stroke="#FF8080"
          />
          <text x="657" y="153" fill="currentColor">
            System program &middot; 85
          </text>
        </g>
        <text
          x="790"
          y="153"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          fill="#FF8080"
          fontWeight="600"
        >
          213
        </text>

        {/* crossing marker */}
        <path
          d="M 597 178 L 597 196"
          fill="none"
          stroke="#FF8080"
          strokeWidth="1.4"
          markerEnd="url(#ar5)"
        />
        <text
          x="597"
          y="214"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          textAnchor="middle"
          fill="#FF8080"
        >
          total crosses here, while loading the System program
        </text>
        <text
          x="597"
          y="228"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          textAnchor="middle"
          fill="currentColor"
          opacity=".68"
        >
          &mdash; not while loading the recipient that caused the growth
        </text>
      </svg>
    </Figure>
  );
}

/**
 * Diagrams for the Alpenglow upgrade article. Same conventions as the
 * transaction diagrams above: fixed-width SVG inside a scrolling `Figure`,
 * literal colors for the permanently dark article surface.
 */

export function AgBanksPerSlot() {
  const lanes = [
    {
      id: "bank_id 7",
      won: true,
      events: ["tx 4vJ9…", "tx 8pQ2…", "block meta"],
    },
    {
      id: "bank_id 8",
      won: false,
      events: ["tx 4vJ9…", "tx c1Ld…", "block meta"],
    },
    {
      id: "bank_id 9",
      won: false,
      events: ["tx 6nT8…", "tx 8pQ2…", "block meta"],
    },
  ];

  return (
    <Figure
      caption={
        <>
          Before Agave 4.3 there was no <Mono>bank_id</Mono> to key on, so a
          pipeline had only the slot — and quietly produced the block on the
          left. The events are illustrative; a real slot carries thousands.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 348"
        role="img"
        aria-label="One slot during replay carrying three candidate banks, tagged bank_id 7, 8 and 9. Only bank_id 7 reaches Confirmed; the other two are never confirmed. Keying a buffer on the slot alone puts events from all three banks into a single block, including transactions from banks 8 and 9 that were never confirmed, with no error raised. Keying on slot and bank_id together yields only bank 7's events, and the other two banks are dropped."
      >
        <defs>
          <marker
            id="agArrow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        {/* the slot, holding every candidate bank */}
        <rect
          x="8"
          y="30"
          width="548"
          height="152"
          rx="6"
          fill="#161A20"
          stroke="#272D36"
        />
        <text
          x="20"
          y="50"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
        >
          slot 412300800
        </text>
        <text
          x="132"
          y="50"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          — three candidate banks during replay
        </text>

        {lanes.map((lane, i) => {
          const y = 62 + i * 40;
          const dim = lane.won ? 1 : 0.45;
          return (
            <g key={lane.id} fontFamily="ui-monospace, monospace">
              <rect
                x="20"
                y={y}
                width="92"
                height="32"
                rx="4"
                fill="#1D222A"
                stroke="#272D36"
                opacity={dim}
              />
              <text
                x="66"
                y={y + 20}
                fontSize="10.5"
                textAnchor="middle"
                fill="currentColor"
                opacity={dim}
              >
                {lane.id}
              </text>

              {lane.events.map((chip, j) => (
                <g key={chip} opacity={dim}>
                  <rect
                    x={122 + j * 106}
                    y={y}
                    width="98"
                    height="32"
                    rx="4"
                    fill="#161A20"
                    stroke="#272D36"
                    strokeDasharray={lane.won ? undefined : "3 3"}
                  />
                  <text
                    x={171 + j * 106}
                    y={y + 20}
                    fontSize="10"
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    {chip}
                  </text>
                </g>
              ))}

              {lane.won ? (
                <>
                  <rect
                    x="444"
                    y={y}
                    width="94"
                    height="32"
                    rx="4"
                    fill="#0F2E24"
                    stroke="#14F195"
                  />
                  <text
                    x="491"
                    y={y + 20}
                    fontSize="10"
                    textAnchor="middle"
                    fill="#14F195"
                    fontWeight="600"
                  >
                    Confirmed
                  </text>
                </>
              ) : (
                <text
                  x="491"
                  y={y + 20}
                  fontSize="10"
                  textAnchor="middle"
                  fill="#79828F"
                >
                  never confirmed
                </text>
              )}
            </g>
          );
        })}

        {/* what each keying choice produces */}
        <path
          d="M 223 182 L 223 212"
          fill="none"
          stroke="#FF8080"
          strokeWidth="1.3"
          markerEnd="url(#agArrow)"
          opacity=".8"
        />
        <path
          d="M 681 182 L 681 212"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.3"
          markerEnd="url(#agArrow)"
          opacity=".8"
        />
        <path
          d="M 556 78 L 681 78 L 681 182"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.3"
          opacity=".8"
        />

        <rect
          x="8"
          y="214"
          width="430"
          height="112"
          rx="6"
          fill="#161A20"
          stroke="#FF8080"
          strokeWidth="1.4"
        />
        <g fontFamily="ui-monospace, monospace">
          <text
            x="26"
            y="240"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            key = slot
          </text>
          <text x="26" y="264" fontSize="10.5" fill="#FF8080">
            events from all three banks land in one block
          </text>
          <text x="26" y="284" fontSize="10.5" fill="#FF8080">
            banks 8 and 9 were never confirmed, but nothing flags them
          </text>
          <text x="26" y="308" fontSize="10" fill="#79828F">
            every pipeline written before Agave 4.3
          </text>
        </g>

        <rect
          x="470"
          y="214"
          width="422"
          height="112"
          rx="6"
          fill="#161A20"
          stroke="#14F195"
          strokeWidth="1.4"
        />
        <g fontFamily="ui-monospace, monospace">
          <text
            x="488"
            y="240"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            key = (slot, bank_id)
          </text>
          <text x="488" y="264" fontSize="10.5" fill="#14F195">
            three events, all of them from bank_id 7
          </text>
          <text x="488" y="284" fontSize="10.5" fill="currentColor">
            banks 8 and 9 lost the race and are dropped
          </text>
          <text x="488" y="308" fontSize="10" fill="#79828F">
            needs Agave 4.3 on the node you stream from
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function AgBankIdAcrossConnections() {
  const rows = [
    {
      label: "connection A",
      host: "rpc-a.example",
      y: 40,
      cards: [
        { id: "bank_id 7", hash: "blockhash 9xK…d4" },
        { id: "bank_id 8", hash: "blockhash 3mB…7a" },
      ],
    },
    {
      label: "connection B",
      host: "rpc-b.example",
      y: 136,
      cards: [
        { id: "bank_id 12", hash: "blockhash 9xK…d4" },
        { id: "bank_id 7", hash: "blockhash 3mB…7a" },
      ],
    },
  ];

  return (
    <Figure
      caption={
        <>
          Both connections are reporting the same two banks for the same slot.
          Every <Mono>bank_id</Mono> disagrees, and one value — <Mono>7</Mono> —
          names a different bank on each side.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 316"
        role="img"
        aria-label="The same slot seen through two gRPC connections. Connection A labels two banks bank_id 7 and bank_id 8; connection B labels the same two banks bank_id 12 and bank_id 7. Banks with matching blockhashes are the same bank and can be merged. Bank_id 7 on connection A and bank_id 7 on connection B are unrelated banks, so merging on bank_id corrupts the result."
      >
        <text
          x="8"
          y="20"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          fill="#79828F"
        >
          one slot, two connections, two independently assigned counters
        </text>

        {rows.map((row) => (
          <g key={row.label} fontFamily="ui-monospace, monospace">
            <rect
              x="8"
              y={row.y}
              width="150"
              height="46"
              rx="4"
              fill="#1D222A"
              stroke="#272D36"
            />
            <text
              x="22"
              y={row.y + 20}
              fontSize="10.5"
              fill="currentColor"
              fontWeight="600"
            >
              {row.label}
            </text>
            <text x="22" y={row.y + 36} fontSize="9.5" fill="#79828F">
              {row.host}
            </text>

            {row.cards.map((card, j) => (
              <g key={card.id + j}>
                <rect
                  x={176 + j * 216}
                  y={row.y}
                  width="200"
                  height="46"
                  rx="4"
                  fill="#161A20"
                  stroke="#272D36"
                />
                <text
                  x={192 + j * 216}
                  y={row.y + 20}
                  fontSize="10.5"
                  fill="currentColor"
                >
                  {card.id}
                </text>
                <text
                  x={192 + j * 216}
                  y={row.y + 36}
                  fontSize="9.5"
                  fill="#14F195"
                >
                  {card.hash}
                </text>
              </g>
            ))}
          </g>
        ))}

        {/* blockhash matches — the same bank, safe to reconcile */}
        <path
          d="M 276 86 L 276 136"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.4"
        />
        <path
          d="M 492 86 L 492 136"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.4"
        />

        {/* same bank_id, different banks — the trap */}
        <path
          d="M 330 86 L 438 136"
          fill="none"
          stroke="#FF8080"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <g>
          <circle cx="384" cy="111" r="9" fill="#331A1A" stroke="#FF8080" />
          <path
            d="M 380 107 L 388 115 M 388 107 L 380 115"
            stroke="#FF8080"
            strokeWidth="1.4"
          />
        </g>

        <g fontFamily="ui-monospace, monospace" fontSize="10.5">
          <line
            x1="616"
            y1="100"
            x2="644"
            y2="100"
            stroke="#14F195"
            strokeWidth="1.4"
          />
          <text x="654" y="104" fill="currentColor">
            blockhashes match
          </text>
          <text x="654" y="120" fill="#79828F" fontSize="9.5">
            one bank, safe to merge
          </text>
          <line
            x1="616"
            y1="146"
            x2="644"
            y2="146"
            stroke="#FF8080"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
          <text x="654" y="150" fill="currentColor">
            bank_ids match
          </text>
          <text x="654" y="166" fill="#79828F" fontSize="9.5">
            two unrelated banks
          </text>
        </g>

        <rect
          x="8"
          y="204"
          width="884"
          height="98"
          rx="6"
          fill="#161A20"
          stroke="#272D36"
        />
        <g fontFamily="ui-monospace, monospace">
          <text
            x="26"
            y="232"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            the only key that crosses connections is the blockhash
          </text>
          <text x="26" y="258" fontSize="10.5" fill="currentColor">
            It arrives on SubscribeUpdateBlockMeta. Nothing on a transaction or
          </text>
          <text x="26" y="278" fontSize="10.5" fill="currentColor">
            slot-status update is comparable across streams — bank_id least of
            all.
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function AgCommitmentLevels() {
  return (
    <Figure
      caption={
        <>
          The levels do not change meaning; the distance between them collapses.{" "}
          <Mono>processed</Mono> still means only that the transaction executed
          in a bank.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 316"
        role="img"
        aria-label="Under TowerBFT a transaction goes from processed to confirmed in one slot, 200 to 400 milliseconds, then to finalized at 12.8 seconds. Under Alpenglow, processed is followed by a single state in which confirmed and finalized are equivalent, reached in roughly 150 milliseconds. A block reaches that state either by the fast path, 80 percent notarizing in one round, or by two rounds of 60 percent, and the two paths are indistinguishable to a client."
      >
        <defs>
          <marker
            id="agArrow2"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
          <marker
            id="agArrow2g"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="#14F195" />
          </marker>
        </defs>

        <text
          x="8"
          y="20"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          fill="#79828F"
        >
          today — TowerBFT
        </text>
        <g fontFamily="ui-monospace, monospace" textAnchor="middle">
          {[
            { x: 8, label: "processed", sub: "executed" },
            { x: 156, label: "confirmed", sub: "200–400ms, optimistic" },
            { x: 304, label: "finalized", sub: "12.8s" },
          ].map((node) => (
            <g key={node.label}>
              <rect
                x={node.x}
                y="32"
                width="128"
                height="48"
                rx="4"
                fill="#161A20"
                stroke="#272D36"
              />
              <text
                x={node.x + 64}
                y="52"
                fontSize="10.5"
                fill="currentColor"
                fontWeight="600"
              >
                {node.label}
              </text>
              <text x={node.x + 64} y="68" fontSize="9.5" fill="#79828F">
                {node.sub}
              </text>
            </g>
          ))}
        </g>
        <path
          d="M 140 56 L 152 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          markerEnd="url(#agArrow2)"
        />
        <path
          d="M 288 56 L 300 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          markerEnd="url(#agArrow2)"
        />

        <line
          x1="450"
          y1="14"
          x2="450"
          y2="112"
          stroke="#272D36"
          strokeWidth="1.2"
        />

        <text
          x="470"
          y="20"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          fill="#79828F"
        >
          with Alpenglow
        </text>
        <g fontFamily="ui-monospace, monospace" textAnchor="middle">
          <rect
            x="470"
            y="32"
            width="128"
            height="48"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text
            x="534"
            y="52"
            fontSize="10.5"
            fill="currentColor"
            fontWeight="600"
          >
            processed
          </text>
          <text x="534" y="68" fontSize="9.5" fill="#79828F">
            executed
          </text>

          <rect
            x="618"
            y="32"
            width="274"
            height="48"
            rx="4"
            fill="#0F2E24"
            stroke="#14F195"
          />
          <text x="755" y="52" fontSize="10.5" fill="#14F195" fontWeight="600">
            confirmed = finalized
          </text>
          <text x="755" y="68" fontSize="9.5" fill="currentColor">
            ~150ms, irreversible
          </text>
        </g>
        <path
          d="M 602 56 L 614 56"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.3"
          markerEnd="url(#agArrow2g)"
        />
        <text
          x="470"
          y="98"
          fontFamily="ui-monospace, monospace"
          fontSize="9.5"
          fill="#79828F"
        >
          one state, two names — confirmed goes away in a later release
        </text>

        <line
          x1="8"
          y1="132"
          x2="892"
          y2="132"
          stroke="#272D36"
          strokeWidth="1.2"
        />
        <text
          x="8"
          y="158"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
        >
          two ways to get there, both invisible from the outside
        </text>

        <g fontFamily="ui-monospace, monospace">
          <rect
            x="8"
            y="176"
            width="300"
            height="42"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text x="26" y="195" fontSize="10.5" fill="currentColor">
            fast path — 80% notarize
          </text>
          <text x="26" y="210" fontSize="9.5" fill="#79828F">
            one round
          </text>

          <rect
            x="8"
            y="232"
            width="300"
            height="42"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text x="26" y="251" fontSize="10.5" fill="currentColor">
            60% notarize, then 60% finalize
          </text>
          <text x="26" y="266" fontSize="9.5" fill="#79828F">
            two rounds
          </text>
        </g>

        <path
          d="M 308 197 L 348 197 L 348 225 L 386 225"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.3"
          markerEnd="url(#agArrow2g)"
        />
        <path
          d="M 308 253 L 348 253 L 348 225 L 386 225"
          fill="none"
          stroke="#14F195"
          strokeWidth="1.3"
        />

        <rect
          x="392"
          y="202"
          width="172"
          height="46"
          rx="23"
          fill="#0F2E24"
          stroke="#14F195"
        />
        <text
          x="478"
          y="230"
          fontFamily="ui-monospace, monospace"
          fontSize="11"
          textAnchor="middle"
          fill="#14F195"
          fontWeight="600"
        >
          finalized
        </text>

        <g fontFamily="ui-monospace, monospace" fontSize="10.5">
          <text x="588" y="196" fill="currentColor">
            Which path wins depends on
          </text>
          <text x="588" y="214" fill="currentColor">
            network latency and topology,
          </text>
          <text x="588" y="232" fill="currentColor">
            not on the block. A tight 60% can
          </text>
          <text x="588" y="250" fill="currentColor">
            finish two rounds before a
          </text>
          <text x="588" y="268" fill="currentColor">
            spread-out 80% finishes one.
          </text>
        </g>

        <text
          x="8"
          y="300"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          No new status appears between processed and finalized, and no client
          change is required on activation day.
        </text>
      </svg>
    </Figure>
  );
}

export function AgVotorCertificates() {
  // Each column is one route out of a proposed block. Rows line up across
  // columns so the three outcomes share a bottom line; `null` leaves a gap
  // bridged by a dashed connector.
  const columns = [
    {
      x: 8,
      head: "fast path — one round",
      accent: true,
      rows: [
        "NotarVote(b)",
        "≥ 80% of stake notarizes",
        "Fast-finalization cert",
        null,
        null,
      ],
      outcome: "FINAL",
      outcomeAccent: true,
    },
    {
      x: 312,
      head: "two rounds",
      accent: false,
      rows: [
        "NotarVote(b)",
        "≥ 60% but < 80%",
        "Notarization cert — not final",
        "FinalVote round, ≥ 60%",
        "Finalization cert",
      ],
      outcome: "FINAL",
      outcomeAccent: true,
    },
    {
      x: 616,
      head: "skip",
      accent: false,
      rows: ["SkipVote(s)", "≥ 60% of stake skips", "Skip cert", null, null],
      outcome: "slot is skipped",
      outcomeAccent: false,
    },
  ];

  const rowY = (i: number) => 134 + i * 36;
  const OUTCOME_Y = 314;

  return (
    <Figure
      caption={
        <>
          Three routes out of a proposed block, and the certificate each one
          produces. A node casts exactly one <Mono>NotarVote</Mono> or{" "}
          <Mono>SkipVote</Mono> per slot; fallback votes are added on top of
          that one, never in place of it.
        </>
      }
      minWidth={760}
    >
      <svg
        viewBox="0 0 900 452"
        role="img"
        aria-label="Three routes out of a block proposed for a slot. On the fast path a NotarVote reaching 80 percent of stake in one round produces a fast-finalization certificate and the block is final. On the two-round path a NotarVote reaching at least 60 but under 80 percent produces a notarization certificate, which is not final, and a second FinalVote round reaching 60 percent produces a finalization certificate and finality. On the third route a SkipVote reaching 60 percent produces a skip certificate and the slot is skipped. Separately, when votes split and no threshold clears, SafeToNotar or SafeToSkip fires, nodes cast an additional fallback vote, and a notarization-fallback certificate can form at 60 percent."
      >
        <defs>
          <marker
            id="agV"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <polygon points="0,0 6,3 0,6" fill="currentColor" />
          </marker>
        </defs>

        <text
          x="8"
          y="18"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          every correct node casts exactly one notarization-or-skip vote per
          slot
        </text>

        {/* the block under consideration */}
        <rect
          x="340"
          y="32"
          width="220"
          height="32"
          rx="4"
          fill="#1D222A"
          stroke="#272D36"
        />
        <text
          x="450"
          y="52"
          fontFamily="ui-monospace, monospace"
          fontSize="10.5"
          textAnchor="middle"
          fill="currentColor"
          fontWeight="600"
        >
          block b proposed for slot s
        </text>

        <path
          d="M 450 64 L 450 82 L 146 82 L 146 98"
          fill="none"
          stroke="#272D36"
          strokeWidth="1.3"
        />
        <path
          d="M 450 64 L 450 98"
          fill="none"
          stroke="#272D36"
          strokeWidth="1.3"
        />
        <path
          d="M 450 64 L 450 82 L 754 82 L 754 98"
          fill="none"
          stroke="#272D36"
          strokeWidth="1.3"
        />

        {columns.map((col) => {
          const cx = col.x + 138;
          const bx = col.x + 20;
          const filled = col.rows.filter(Boolean).length;
          return (
            <g key={col.head} fontFamily="ui-monospace, monospace">
              {/* column head */}
              <rect
                x={col.x}
                y="98"
                width="276"
                height="28"
                rx="4"
                fill={col.accent ? "#0F2E24" : "#1D222A"}
                stroke={col.accent ? "#14F195" : "#272D36"}
              />
              <text
                x={cx}
                y="117"
                fontSize="10.5"
                textAnchor="middle"
                fill={col.accent ? "#14F195" : "currentColor"}
                fontWeight="600"
              >
                {col.head}
              </text>

              {col.rows.map((row, i) =>
                row === null ? null : (
                  <g key={row}>
                    <path
                      d={`M ${cx} ${i === 0 ? 126 : rowY(i - 1) + 28} L ${cx} ${rowY(i)}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      opacity=".45"
                      markerEnd="url(#agV)"
                    />
                    <rect
                      x={bx}
                      y={rowY(i)}
                      width="236"
                      height="28"
                      rx="4"
                      fill="#161A20"
                      stroke="#272D36"
                    />
                    <text
                      x={cx}
                      y={rowY(i) + 19}
                      fontSize="10.5"
                      textAnchor="middle"
                      fill="currentColor"
                    >
                      {row}
                    </text>
                  </g>
                ),
              )}

              {/* bridge the gap so all three outcomes share a bottom line */}
              <path
                d={`M ${cx} ${rowY(filled - 1) + 28} L ${cx} ${OUTCOME_Y}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                opacity=".45"
                strokeDasharray={filled < 5 ? "4 4" : undefined}
                markerEnd="url(#agV)"
              />

              <rect
                x={bx}
                y={OUTCOME_Y}
                width="236"
                height="32"
                rx={col.outcomeAccent ? 16 : 4}
                fill={col.outcomeAccent ? "#0F2E24" : "#161A20"}
                stroke={col.outcomeAccent ? "#14F195" : "#272D36"}
              />
              <text
                x={cx}
                y={OUTCOME_Y + 21}
                fontSize="10.5"
                textAnchor="middle"
                fill={col.outcomeAccent ? "#14F195" : "#79828F"}
                fontWeight="600"
              >
                {col.outcome}
              </text>
            </g>
          );
        })}

        {/* the fallback lane, which is not a fourth route but an extra vote */}
        <rect
          x="8"
          y="372"
          width="884"
          height="72"
          rx="6"
          fill="#161A20"
          stroke="#272D36"
          strokeDasharray="4 4"
        />
        <g fontFamily="ui-monospace, monospace">
          <text
            x="26"
            y="396"
            fontSize="10.5"
            fontWeight="600"
            fill="currentColor"
          >
            votes split and nothing clears 60%
          </text>
          <text x="26" y="416" fontSize="10.5" fill="currentColor">
            SafeToNotar / SafeToSkip fires → notar-fallback or skip-fallback
            vote → Notar-fallback cert at ≥ 60%
          </text>
          <text x="26" y="434" fontSize="10" fill="#79828F">
            A fallback vote is a second vote added on top of the one required
            vote, never a replacement, and only once it is safe to add.
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function AgBlockLifecycle() {
  const stages = [
    {
      x: 8,
      label: "leader builds",
      sub: "a block",
      note: "unchanged",
      tone: "muted",
    },
    {
      x: 184,
      label: "propagation",
      sub: "Turbine",
      note: "Phase 2: Rotor, later",
      tone: "plain",
    },
    {
      x: 360,
      label: "execution",
      sub: "SVM",
      note: "unchanged",
      tone: "muted",
    },
    {
      x: 536,
      label: "consensus",
      sub: "TowerBFT",
      note: "Phase 1: Votor, Agave 4.3",
      tone: "green",
    },
    {
      x: 712,
      label: "final",
      sub: "12.8s today",
      note: "~150ms",
      tone: "green",
    },
  ] as const;

  return (
    <Figure
      caption={
        <>
          Alpenglow replaces how a block is agreed on and, later, how it is
          spread across the network. How transactions execute does not change.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 190"
        role="img"
        aria-label="The life of a block in five stages: a leader builds it, Turbine propagates it, the SVM executes it, TowerBFT reaches consensus on it, and it becomes final after 12.8 seconds. Alpenglow Phase 1, Votor, replaces the consensus stage in Agave 4.3 and brings finality to roughly 150 milliseconds. Phase 2, Rotor, later replaces the propagation stage. Building and execution are unchanged."
      >
        <defs>
          <marker
            id="agLife"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        <text
          x="8"
          y="20"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          the life of one block, and where Alpenglow changes it
        </text>

        {stages.map((st, i) => {
          const green = st.tone === "green";
          const cx = st.x + 75;
          return (
            <g
              key={st.label}
              fontFamily="ui-monospace, monospace"
              textAnchor="middle"
            >
              <rect
                x={st.x}
                y="40"
                width="150"
                height="54"
                rx="4"
                fill={green ? "#0F2E24" : "#161A20"}
                stroke={green ? "#14F195" : "#272D36"}
                strokeWidth={green ? 1.4 : 1}
              />
              <text
                x={cx}
                y="62"
                fontSize="10.5"
                fontWeight="600"
                fill={green ? "#14F195" : "currentColor"}
              >
                {st.label}
              </text>
              <text x={cx} y="80" fontSize="9.5" fill="#79828F">
                {st.sub}
              </text>
              <text
                x={cx}
                y="128"
                fontSize="10"
                fill={
                  st.tone === "green"
                    ? "#14F195"
                    : st.tone === "muted"
                      ? "#79828F"
                      : "currentColor"
                }
                fontWeight={st.tone === "muted" ? undefined : "600"}
              >
                {st.note}
              </text>
              {i < stages.length - 1 ? (
                <path
                  d={`M ${st.x + 150} 67 L ${st.x + 178} 67`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  markerEnd="url(#agLife)"
                />
              ) : null}
            </g>
          );
        })}

        <text
          x="8"
          y="172"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          green: replaced by Alpenglow · grey: untouched
        </text>
      </svg>
    </Figure>
  );
}

export function DnSignerFlow() {
  const rows = [
    {
      label: "today: durable nonce transaction",
      y: 46,
      tone: "muted",
      stages: [
        { label: "cold key signs", sub: "a full transaction" },
        { label: "anyone broadcasts", sub: "nonce replaces blockhash" },
        { label: "runtime checks", sub: "and advances nonce account" },
        { label: "instructions run", sub: "top-level, key signs" },
      ],
    },
    {
      label: "replacement: offline signer program",
      y: 166,
      tone: "green",
      stages: [
        { label: "cold key signs", sub: "a message, no blockhash" },
        { label: "hot relayer wraps", sub: "fresh blockhash, pays fee" },
        { label: "program verifies", sub: "and advances its own nonce" },
        { label: "instructions run", sub: "via CPI, PDA signs" },
      ],
    },
  ] as const;

  return (
    <Figure
      caption={
        <>
          Durable nonces make the validator special-case transactions that skip
          the blockhash check. The replacement moves signature checking and
          replay protection into an ordinary onchain program, so every
          transaction the validator sees is a normal blockhash transaction.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 262"
        role="img"
        aria-label="Two flows compared. Today, a cold key signs a full durable nonce transaction, anyone broadcasts it, the runtime checks and advances the nonce account, and the instructions run top-level with the key as signer. In the replacement, the cold key signs a message without a blockhash, a hot relayer wraps it in a fresh blockhash transaction and pays the fee, an onchain program verifies the signature and advances its own nonce, and the instructions run through CPI with a PDA as signer."
      >
        <defs>
          <marker
            id="dnFlow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        {rows.map((row) => {
          const green = row.tone === "green";
          return (
            <g key={row.label} fontFamily="ui-monospace, monospace">
              <text
                x="8"
                y={row.y - 14}
                fontSize="10.5"
                fontWeight="600"
                fill={green ? "#14F195" : "#79828F"}
              >
                {row.label}
              </text>
              {row.stages.map((st, i) => {
                const x = 8 + i * 224;
                const cx = x + 99;
                return (
                  <g key={st.label + i} textAnchor="middle">
                    <rect
                      x={x}
                      y={row.y}
                      width="198"
                      height="54"
                      rx="4"
                      fill={green ? "#0F2E24" : "#161A20"}
                      stroke={green ? "#14F195" : "#272D36"}
                      strokeWidth={green ? 1.4 : 1}
                    />
                    <text
                      x={cx}
                      y={row.y + 22}
                      fontSize="10.5"
                      fontWeight="600"
                      fill={green ? "#14F195" : "currentColor"}
                    >
                      {st.label}
                    </text>
                    <text x={cx} y={row.y + 40} fontSize="9.5" fill="#79828F">
                      {st.sub}
                    </text>
                    {i < row.stages.length - 1 ? (
                      <path
                        d={`M ${x + 198} ${row.y + 27} L ${x + 220} ${row.y + 27}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        markerEnd="url(#dnFlow)"
                      />
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        })}

        <text
          x="8"
          y="250"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          the signed payload no longer expires with a blockhash, and the
          transaction carrying it always does
        </text>
      </svg>
    </Figure>
  );
}

export function DnCallStacks() {
  const panels = [
    {
      title: "Anza programmatic signer",
      x: 8,
      boxes: [
        {
          depth: 1,
          label: "Ed25519 Signer · Submit",
          sub: "verifies authority signatures",
          tone: "plain",
        },
        {
          depth: 2,
          label: "Executor · Execute",
          sub: "checks message against nonce",
          tone: "plain",
        },
        {
          depth: 3,
          label: "Nonce · Advance",
          sub: "consumes the nonce",
          tone: "plain",
        },
        {
          depth: 3,
          label: "your instructions",
          sub: "programmatic-signer PDA has signer privilege",
          tone: "green",
        },
      ],
    },
    {
      title: "Blueshift Vector",
      x: 462,
      boxes: [
        {
          depth: 1,
          label: "Vector · Advance",
          sub: "verifies signature, advances nonce",
          tone: "plain",
        },
        {
          depth: 1,
          label: "Vector · Passthrough",
          sub: "replays embedded instructions",
          tone: "plain",
        },
        {
          depth: 2,
          label: "your instructions",
          sub: "vector PDA signs",
          tone: "green",
        },
        {
          depth: 1,
          label: "optional top-level ixs",
          sub: "e.g. deadline, also signed",
          tone: "muted",
        },
      ],
    },
  ] as const;

  return (
    <Figure
      caption={
        <>
          Both designs run the authorized instructions through CPI. Under
          Anza&apos;s design they start at stack height 3; under Vector they
          start at stack height 2. Programs that require top-level calls reject
          both.
        </>
      }
      minWidth={760}
    >
      <svg
        viewBox="0 0 900 312"
        role="img"
        aria-label="Instruction call stacks compared. In Anza's programmatic signer, the top-level Ed25519 Signer Submit instruction verifies signatures and calls the Executor, which calls the Nonce program to advance the nonce and then calls your instructions at stack height 3, where the programmatic-signer PDA has signer privilege. In Blueshift Vector, a top-level Advance instruction verifies the signature and advances the nonce, a sibling top-level Passthrough instruction calls your instructions at stack height 2 with the vector PDA as signer, and optional top-level instructions such as a deadline check are also covered by the signature."
      >
        {panels.map((panel) => (
          <g key={panel.title} fontFamily="ui-monospace, monospace">
            <text
              x={panel.x}
              y="20"
              fontSize="11"
              fontWeight="600"
              fill="currentColor"
            >
              {panel.title}
            </text>
            {panel.boxes.map((box, i) => {
              const green = box.tone === "green";
              const muted = box.tone === "muted";
              const x = panel.x + (box.depth - 1) * 36;
              const y = 40 + i * 66;
              // Connect each nested call to the nearest earlier box one level up.
              const parentIndex = panel.boxes
                .slice(0, i)
                .map((b): number => b.depth)
                .lastIndexOf(box.depth - 1);
              const stemX = panel.x + (box.depth - 2) * 36 + 16;
              const stemTop = 40 + parentIndex * 66 + 48;
              return (
                <g key={box.label}>
                  {box.depth > 1 && parentIndex >= 0 ? (
                    <path
                      d={`M ${stemX} ${stemTop} L ${stemX} ${y + 24} L ${x} ${y + 24}`}
                      fill="none"
                      stroke="#79828F"
                      strokeWidth="1"
                    />
                  ) : null}
                  <rect
                    x={x}
                    y={y}
                    width="340"
                    height="48"
                    rx="4"
                    fill={green ? "#0F2E24" : "#161A20"}
                    stroke={green ? "#14F195" : "#272D36"}
                    strokeWidth={green ? 1.4 : 1}
                    strokeDasharray={muted ? "4 3" : undefined}
                  />
                  <text
                    x={x + 14}
                    y={y + 20}
                    fontSize="10.5"
                    fontWeight="600"
                    fill={
                      green ? "#14F195" : muted ? "#79828F" : "currentColor"
                    }
                  >
                    {box.label}
                  </text>
                  <text x={x + 14} y={y + 36} fontSize="9.5" fill="#79828F">
                    {box.sub}
                  </text>
                  <text
                    x={x + 326}
                    y={y + 20}
                    fontSize="9.5"
                    textAnchor="end"
                    fill={green ? "#14F195" : "#79828F"}
                  >
                    {`height ${box.depth}`}
                  </text>
                </g>
              );
            })}
          </g>
        ))}

        <text
          x="8"
          y="304"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          indent: one CPI level · green: the instructions the authority signed ·
          height 1: top-level instruction
        </text>
      </svg>
    </Figure>
  );
}

export function DmCopyPaths() {
  const rows = [
    {
      label: "today: copy in, copy out",
      y: 46,
      tone: "muted",
      stages: [
        { label: "account data", sub: "in validator memory" },
        { label: "copy into the VM", sub: "before the program runs" },
        { label: "program runs", sub: "on the copy, CPIs copy again" },
        { label: "copy back", sub: "and compare for changes" },
      ],
    },
    {
      label: "direct mapping: no copies",
      y: 166,
      tone: "green",
      stages: [
        { label: "account data", sub: "in validator memory" },
        { label: "VM maps it", sub: "same bytes, no copy" },
        { label: "program runs", sub: "reads and writes in place" },
        { label: "nothing to copy back", sub: "each access was checked" },
      ],
    },
  ] as const;

  return (
    <Figure
      caption={
        <>
          Today the validator copies account data into the virtual machine and
          back, and every CPI repeats that. With direct mapping the virtual
          machine points at the account data itself, so the runtime has to check
          each read and write as it happens.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 262"
        role="img"
        aria-label="Two flows compared. Today, account data in validator memory is copied into the virtual machine, the program runs on the copy while CPIs copy it again, and the data is copied back and compared for changes. With direct mapping, the virtual machine maps the same bytes without copying, the program reads and writes them in place, and there is nothing to copy back because each access was checked."
      >
        <defs>
          <marker
            id="dmFlow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        {rows.map((row) => {
          const green = row.tone === "green";
          return (
            <g key={row.label} fontFamily="ui-monospace, monospace">
              <text
                x="8"
                y={row.y - 14}
                fontSize="10.5"
                fontWeight="600"
                fill={green ? "#14F195" : "#79828F"}
              >
                {row.label}
              </text>
              {row.stages.map((st, i) => {
                const x = 8 + i * 224;
                const cx = x + 99;
                return (
                  <g key={st.label + i} textAnchor="middle">
                    <rect
                      x={x}
                      y={row.y}
                      width="198"
                      height="54"
                      rx="4"
                      fill={green ? "#0F2E24" : "#161A20"}
                      stroke={green ? "#14F195" : "#272D36"}
                      strokeWidth={green ? 1.4 : 1}
                    />
                    <text
                      x={cx}
                      y={row.y + 22}
                      fontSize="10.5"
                      fontWeight="600"
                      fill={green ? "#14F195" : "currentColor"}
                    >
                      {st.label}
                    </text>
                    <text x={cx} y={row.y + 40} fontSize="9.5" fill="#79828F">
                      {st.sub}
                    </text>
                    {i < row.stages.length - 1 ? (
                      <path
                        d={`M ${x + 198} ${row.y + 27} L ${x + 220} ${row.y + 27}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.3"
                        markerEnd="url(#dmFlow)"
                      />
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        })}

        <text
          x="8"
          y="250"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          up to four copies per instruction become zero, and every memory access
          is checked instead
        </text>
      </svg>
    </Figure>
  );
}

export function DmAccountAccess() {
  const dataEnd = 470;
  const accesses = [
    { x: 240, label: "write to a read-only account, then restore it" },
    { x: 680, label: "read past the end of the data" },
  ] as const;
  const rows = [
    {
      label: "before: checked only when the program returns",
      y: 24,
      tone: "muted",
      results: ["allowed, nothing noticed", "allowed, reads the padding"],
    },
    {
      label: "after: every access is checked",
      y: 152,
      tone: "green",
      results: [
        "fails: ReadonlyDataModified",
        "fails: AccountDataTooSmall or InvalidRealloc",
      ],
    },
  ] as const;

  return (
    <Figure
      caption={
        <>
          The same account bytes, before and after. Today the runtime only
          compares the data when the program returns, so a write that is undone
          in time, or a read into the reserved padding after the data, goes
          unnoticed. Under the new rules each access is checked as it happens.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 280"
        role="img"
        aria-label="The same account shown twice: account data up to its current length, followed by 10 KiB of reserved padding. Before, writing to a read-only account and restoring it is allowed and nothing is noticed, and reading past the end of the data is allowed and reads the padding. After, the write fails with ReadonlyDataModified, and the read fails with AccountDataTooSmall or InvalidRealloc."
      >
        {rows.map((row) => {
          const green = row.tone === "green";
          const barY = row.y + 14;
          return (
            <g key={row.label} fontFamily="ui-monospace, monospace">
              <text
                x="8"
                y={row.y}
                fontSize="10.5"
                fontWeight="600"
                fill={green ? "#14F195" : "#79828F"}
              >
                {row.label}
              </text>

              <rect
                x="8"
                y={barY}
                width={dataEnd - 8}
                height="36"
                rx="4"
                fill={green ? "#0F2E24" : "#161A20"}
                stroke={green ? "#14F195" : "#272D36"}
                strokeWidth={green ? 1.4 : 1}
              />
              <text
                x={(8 + dataEnd) / 2}
                y={barY + 22}
                fontSize="10"
                textAnchor="middle"
                fill={green ? "#14F195" : "currentColor"}
              >
                account data (current length)
              </text>
              <rect
                x={dataEnd}
                y={barY}
                width={892 - dataEnd}
                height="36"
                rx="4"
                fill="#1D222A"
                stroke="#79828F"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <text
                x={(dataEnd + 892) / 2}
                y={barY + 22}
                fontSize="10"
                textAnchor="middle"
                fill="#79828F"
              >
                10 KiB reserved padding
              </text>

              {accesses.map((a, i) => {
                const fails = green;
                return (
                  <g key={a.label} textAnchor="middle">
                    <circle
                      cx={a.x}
                      cy={barY + 36}
                      r="3.5"
                      fill={fails ? "#FF8080" : "#79828F"}
                    />
                    <path
                      d={`M ${a.x} ${barY + 40} L ${a.x} ${barY + 54}`}
                      stroke={fails ? "#FF8080" : "#79828F"}
                      strokeWidth="1.2"
                    />
                    <text
                      x={a.x}
                      y={barY + 68}
                      fontSize="9.5"
                      fill="currentColor"
                    >
                      {a.label}
                    </text>
                    <text
                      x={a.x}
                      y={barY + 85}
                      fontSize="10"
                      fontWeight="600"
                      fill={fails ? "#FF8080" : "#79828F"}
                    >
                      {row.results[i]}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        <text
          x="8"
          y="270"
          fontFamily="ui-monospace, monospace"
          fontSize="10"
          fill="#79828F"
        >
          a write past the end of a writable account your program owns still
          works: it grows the account, within the resize limits
        </text>
      </svg>
    </Figure>
  );
}

export function RpcRequestRouting() {
  const services = [
    {
      y: 154,
      name: "Cloudbreak",
      role: "Account state · PostgreSQL",
      count: "14 methods",
      tone: "green",
      lines: [
        "e.g. getAccountInfo, getBalance, getProgramAccounts,",
        "getTokenAccountsByOwner, + optional modules (getSupply, getVoteAccounts…)",
      ],
    },
    {
      y: 242,
      name: "Superbank",
      role: "Ledger history · ClickHouse",
      count: "15 methods",
      tone: "green",
      lines: [
        "e.g. getTransaction, getSignaturesForAddress,",
        "getSignatureStatuses, getLatestBlockhash, getBlock",
      ],
    },
    {
      y: 330,
      name: "Agave v5.0",
      role: "Live node",
      count: "keeps 23 methods",
      tone: "plain",
      lines: [
        "e.g. sendTransaction, simulateTransaction, getFeeForMessage,",
        "getLeaderSchedule, + WebSocket subscriptions",
      ],
    },
  ] as const;

  const routerY = 253;
  const routerMid = routerY + 27;

  return (
    <Figure
      caption={
        <>
          Agave v5.0 stops answering reads. A router sends each method to
          Cloudbreak, Superbank, or Agave.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 442"
        role="img"
        aria-label="Who answers JSON-RPC requests, today and in Agave v5.0. Today, an app sends every request to one Agave RPC node, which answers all 54 standard HTTP methods: reads, scans, history and sendTransaction. In Agave v5.0, the app sends requests to a router, which is your RPC endpoint, and the router sends each method to one of three services. Cloudbreak serves account state from PostgreSQL, 14 methods including getAccountInfo, getBalance, getProgramAccounts and getTokenAccountsByOwner, plus optional modules. Superbank serves ledger history from ClickHouse, 15 methods including getTransaction, getSignaturesForAddress, getSignatureStatuses, getLatestBlockhash and getBlock. Agave v5.0 stays the live node and keeps 23 methods including sendTransaction, simulateTransaction, getFeeForMessage, getLeaderSchedule and WebSocket subscriptions. getSlot and getHealth are served by both Cloudbreak and Superbank."
      >
        <defs>
          <marker
            id="rrFlow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        <g fontFamily="ui-monospace, monospace">
          {/* ============ TODAY ============ */}
          <text x="8" y="20" fontSize="10.5" fontWeight="600" fill="#79828F">
            today: one node answers everything
          </text>
          <g textAnchor="middle">
            <rect
              x="8"
              y="46"
              width="120"
              height="54"
              rx="4"
              fill="#161A20"
              stroke="#272D36"
            />
            <text
              x="68"
              y="78"
              fontSize="10.5"
              fontWeight="600"
              fill="currentColor"
            >
              App
            </text>
            <path
              d="M 128 73 L 166 73"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              markerEnd="url(#rrFlow)"
            />
            <rect
              x="170"
              y="38"
              width="330"
              height="70"
              rx="4"
              fill="#161A20"
              stroke="#272D36"
            />
            <text
              x="335"
              y="60"
              fontSize="10.5"
              fontWeight="600"
              fill="currentColor"
            >
              Agave RPC node
            </text>
            <text x="335" y="78" fontSize="9.5" fill="#79828F">
              answers all 54 standard HTTP methods
            </text>
            <text x="335" y="94" fontSize="9.5" fill="#79828F">
              reads, scans, history, sendTransaction
            </text>
          </g>

          <line
            x1="8"
            y1="126"
            x2="892"
            y2="126"
            stroke="#272D36"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* ============ AGAVE v5.0 ============ */}
          <text x="8" y="146" fontSize="10.5" fontWeight="600" fill="#14F195">
            Agave v5.0: a router splits the work
          </text>

          <g textAnchor="middle">
            <rect
              x="8"
              y={routerY}
              width="120"
              height="54"
              rx="4"
              fill="#161A20"
              stroke="#272D36"
            />
            <text
              x="68"
              y={routerMid + 4}
              fontSize="10.5"
              fontWeight="600"
              fill="currentColor"
            >
              App
            </text>
            <path
              d={`M 128 ${routerMid} L 166 ${routerMid}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              markerEnd="url(#rrFlow)"
            />
            <rect
              x="170"
              y={routerY}
              width="150"
              height="54"
              rx="4"
              fill="#0F2E24"
              stroke="#14F195"
              strokeWidth="1.4"
            />
            <text
              x="245"
              y={routerMid - 3}
              fontSize="10.5"
              fontWeight="600"
              fill="#14F195"
            >
              Router
            </text>
            <text x="245" y={routerMid + 13} fontSize="9.5" fill="#79828F">
              your RPC endpoint
            </text>
          </g>

          {services.map((svc) => {
            const green = svc.tone === "green";
            const mid = svc.y + 38;
            return (
              <g key={svc.name}>
                <path
                  d={
                    mid === routerMid
                      ? `M 320 ${routerMid} L 396 ${mid}`
                      : `M 320 ${routerMid} L 360 ${routerMid} L 360 ${mid} L 396 ${mid}`
                  }
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  markerEnd="url(#rrFlow)"
                />
                <rect
                  x="400"
                  y={svc.y}
                  width="492"
                  height="76"
                  rx="4"
                  fill={green ? "#0F2E24" : "#161A20"}
                  stroke={green ? "#14F195" : "#272D36"}
                  strokeWidth={green ? 1.4 : 1}
                />
                <text
                  x="414"
                  y={svc.y + 20}
                  fontSize="10.5"
                  fontWeight="600"
                  fill={green ? "#14F195" : "currentColor"}
                >
                  {svc.name}
                </text>
                <text
                  x="878"
                  y={svc.y + 20}
                  fontSize="9.5"
                  textAnchor="end"
                  fill={green ? "#14F195" : "#79828F"}
                >
                  {svc.count}
                </text>
                <text x="414" y={svc.y + 36} fontSize="9.5" fill="#79828F">
                  {svc.role}
                </text>
                {svc.lines.map((line, i) => (
                  <text
                    key={line}
                    x="414"
                    y={svc.y + 54 + i * 14}
                    fontSize="9.5"
                    fill="#79828F"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}

          <text x="8" y="432" fontSize="10" fill="#79828F">
            getSlot and getHealth are served by both Cloudbreak and Superbank:
            14 + 15 + these 2 = the 31 methods that move
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function RpcDataFlow() {
  const sources = [
    "Yellowstone Fumarole",
    "Yellowstone gRPC",
    "JSON-RPC getBlock",
    "Bigtable",
  ] as const;

  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    sub: string | null,
    opts: { green?: boolean; dashed?: boolean } = {},
  ) => (
    <g key={title} textAnchor="middle">
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={opts.green ? "#0F2E24" : "#161A20"}
        stroke={opts.green ? "#14F195" : "#272D36"}
        strokeWidth={opts.green ? 1.4 : 1}
        strokeDasharray={opts.dashed ? "4 3" : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 3 : y + h / 2 + 4}
        fontSize="10.5"
        fontWeight="600"
        fill={opts.green ? "#14F195" : opts.dashed ? "#79828F" : "currentColor"}
      >
        {title}
      </text>
      {sub ? (
        <text x={x + w / 2} y={y + h / 2 + 13} fontSize="9.5" fill="#79828F">
          {sub}
        </text>
      ) : null}
    </g>
  );

  const arrow = (d: string, dashed = false) => (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeDasharray={dashed ? "4 3" : undefined}
      markerEnd="url(#dfFlow)"
    />
  );

  return (
    <Figure
      caption={
        <>
          Cloudbreak and Superbank keep their own copies of chain data, fed from
          a validator&apos;s Yellowstone gRPC stream or another ledger source.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 500"
        role="img"
        aria-label="How data reaches Cloudbreak and Superbank. For Cloudbreak, a validator running Agave with the Yellowstone gRPC Geyser plugin streams to the Cloudbreak indexer, which writes to PostgreSQL filtered by program owner, and the Cloudbreak API server answers JSON-RPC from it. An optional snapshot seeds the indexer, and is required for the getSupply, getLargestAccounts and getTokenLargestAccounts modules. For Superbank, an ingester reads from Yellowstone Fumarole, Yellowstone gRPC, JSON-RPC getBlock or Bigtable and writes to ClickHouse, and the stateless Superbank RPC server answers from it. An optional head cache, off by default and fed by a Yellowstone gRPC stream, serves recent slots and is needed for getSignatureStatuses without searchTransactionHistory and for processed commitment."
      >
        <defs>
          <marker
            id="dfFlow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        <g fontFamily="ui-monospace, monospace">
          {/* ============ CLOUDBREAK ============ */}
          <text x="8" y="20" fontSize="10.5" fontWeight="600" fill="#14F195">
            Cloudbreak: account state
          </text>
          {box(
            8,
            36,
            190,
            56,
            "Validator (Agave)",
            "Yellowstone gRPC Geyser plugin",
          )}
          {arrow("M 198 64 L 266 64")}
          <text
            x="232"
            y="56"
            fontSize="9.5"
            textAnchor="middle"
            fill="#79828F"
          >
            stream
          </text>
          {box(270, 36, 150, 56, "Cloudbreak indexer", null, { green: true })}
          {arrow("M 420 64 L 486 64")}
          {box(490, 36, 160, 56, "PostgreSQL", "filtered by program owner")}
          {arrow("M 650 64 L 686 64")}
          {box(690, 36, 202, 56, "Cloudbreak API server", "JSON-RPC", {
            green: true,
          })}

          {box(270, 122, 150, 38, "Snapshot", "optional", { dashed: true })}
          {arrow("M 345 122 L 345 96", true)}
          <text x="270" y="180" fontSize="9.5" fill="#79828F">
            required for the getSupply, getLargestAccounts and
          </text>
          <text x="270" y="194" fontSize="9.5" fill="#79828F">
            getTokenLargestAccounts modules
          </text>

          <line
            x1="8"
            y1="216"
            x2="892"
            y2="216"
            stroke="#272D36"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* ============ SUPERBANK ============ */}
          <text x="8" y="240" fontSize="10.5" fontWeight="600" fill="#14F195">
            Superbank: ledger history
          </text>
          {sources.map((label, i) =>
            box(8, 256 + i * 38, 190, 30, label, null),
          )}
          {sources.map((label, i) =>
            arrow(
              `M 198 ${271 + i * 38} L 234 ${271 + i * 38} L 234 ${328} L 266 ${328}`,
            ),
          )}
          {box(270, 300, 150, 56, "Superbank ingester", "ingests the ledger", {
            green: true,
          })}
          {arrow("M 420 328 L 486 328")}
          {box(490, 300, 160, 56, "ClickHouse", null)}
          {arrow("M 650 328 L 686 328")}
          {box(690, 300, 202, 56, "Superbank RPC server", "stateless", {
            green: true,
          })}

          {box(270, 408, 150, 40, "Yellowstone gRPC", "stream", {
            dashed: true,
          })}
          {arrow("M 420 428 L 486 428", true)}
          {box(490, 408, 160, 40, "Head cache", "off by default", {
            dashed: true,
          })}
          {arrow("M 650 428 L 791 428 L 791 360", true)}
          <text x="270" y="474" fontSize="9.5" fill="#79828F">
            serves recent slots: needed for getSignatureStatuses without
          </text>
          <text x="270" y="488" fontSize="9.5" fill="#79828F">
            searchTransactionHistory, and for processed
          </text>
        </g>
      </svg>
    </Figure>
  );
}

export function FlhHandover() {
  const mono = "ui-monospace, monospace";
  const laterSlots = [
    { x: 404, label: "slot 102" },
    { x: 584, label: "slot 103" },
    { x: 764, label: "slot 104" },
  ];
  const events = [
    { label: "11 · tx 4vJ9…", abandoned: true },
    { label: "11 · tx c1Ld…", abandoned: true },
    { label: "UpdateParent", marker: true },
    { label: "12 · tx 4vJ9…" },
    { label: "12 · tx 8pQ2…" },
    { label: "12 · block meta" },
    { label: "12 · Confirmed", confirmed: true },
  ];

  return (
    <Figure
      caption={
        <>
          With fast leader handover, the leader of slots 101 to 104 starts
          building on slot 100 before slot 100 is certified. When the network
          skips slot 100, the leader emits an UpdateParent marker and rebuilds
          on slot 99, so slot 101 gets two banks. Notarized is the consensus
          vote on a block; Confirmed is the slot status a Geyser stream reports.
          Plugins receive UpdateParent through{" "}
          <Mono>notify_entry_update_parent</Mono>, but Yellowstone does not
          forward it, so don&apos;t rely on seeing it, or on this order of
          events. Slot, bank and transaction numbers are illustrative.
        </>
      }
      minWidth={720}
    >
      <svg
        viewBox="0 0 900 354"
        role="img"
        aria-label="Fast leader handover. Slot 99 is notarized. The previous leader's slot 100 is still waiting for votes when the next leader starts slot 101 on top of it, as bank_id 11. The network then skips slot 100. The leader emits an UpdateParent marker and builds slot 101 again on slot 99, as bank_id 12, and continues with slots 102 to 104. Bank 11 is never confirmed and bank 12 reaches Confirmed. Illustrative Geyser plugin events for slot 101: two transactions from bank 11, the UpdateParent marker, two transactions and block metadata from bank 12, then a Confirmed status for bank 12. Keying on slot alone merges transactions from both banks into one block. Keying on slot and bank_id keeps bank 12 and drops bank 11. bank_id is local to one validator, so buffer per connection and reconcile providers on the blockhash."
      >
        <defs>
          <marker
            id="flhArrow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0,0 7,3.5 0,7" fill="currentColor" />
          </marker>
        </defs>

        {/* the leader window */}
        <text x="204" y="14" fontFamily={mono} fontSize="10" fill="#79828F">
          leader window
        </text>
        <path
          d="M 204 26 L 204 20 L 892 20 L 892 26"
          fill="none"
          stroke="#79828F"
          strokeWidth="1"
        />

        <g fontFamily={mono}>
          {/* first try: slot 101 on slot 100 */}
          <rect
            x="8"
            y="36"
            width="150"
            height="44"
            rx="4"
            fill="#161A20"
            stroke="#FF8080"
            strokeDasharray="3 3"
          />
          <text
            x="20"
            y="54"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            slot 100
          </text>
          <text x="20" y="70" fontSize="10" fill="#FF8080">
            skipped by the network
          </text>
          <path
            d="M 158 58 L 198 58"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            markerEnd="url(#flhArrow)"
            opacity=".45"
          />
          <g opacity=".45">
            <rect
              x="204"
              y="36"
              width="166"
              height="44"
              rx="4"
              fill="#1D222A"
              stroke="#272D36"
              strokeDasharray="3 3"
            />
            <text
              x="216"
              y="54"
              fontSize="11"
              fontWeight="600"
              fill="currentColor"
            >
              slot 101
            </text>
            <text x="216" y="70" fontSize="10" fill="currentColor">
              bank_id 11
            </text>
          </g>
          <text x="388" y="62" fontSize="10.5" fill="#79828F">
            abandoned, never confirmed
          </text>

          {/* the switch */}
          <path
            d="M 287 80 L 287 122"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="4 3"
            markerEnd="url(#flhArrow)"
          />
          <text x="298" y="106" fontSize="10.5" fill="currentColor">
            UpdateParent marker: switch to slot 99
          </text>

          {/* second try: slot 101 on slot 99, then the rest of the window */}
          <rect
            x="8"
            y="128"
            width="150"
            height="44"
            rx="4"
            fill="#161A20"
            stroke="#272D36"
          />
          <text
            x="20"
            y="146"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            slot 99
          </text>
          <text x="20" y="162" fontSize="10" fill="#79828F">
            notarized
          </text>
          <path
            d="M 158 150 L 198 150"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            markerEnd="url(#flhArrow)"
          />
          <rect
            x="204"
            y="128"
            width="166"
            height="44"
            rx="4"
            fill="#0F2E24"
            stroke="#14F195"
          />
          <text
            x="216"
            y="146"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            slot 101
          </text>
          <text x="216" y="162" fontSize="10" fill="#14F195">
            bank_id 12, Confirmed
          </text>

          {laterSlots.map((slot) => (
            <g key={slot.label}>
              <path
                d={`M ${slot.x - 34} 150 L ${slot.x - 6} 150`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                markerEnd="url(#flhArrow)"
              />
              <rect
                x={slot.x}
                y="128"
                width="128"
                height="44"
                rx="4"
                fill="#1D222A"
                stroke="#272D36"
              />
              <text
                x={slot.x + 64}
                y="154"
                fontSize="11"
                textAnchor="middle"
                fill="currentColor"
              >
                {slot.label}
              </text>
            </g>
          ))}
        </g>

        {/* what a stream sees */}
        <rect
          x="8"
          y="196"
          width="884"
          height="150"
          rx="6"
          fill="#161A20"
          stroke="#272D36"
        />
        <g fontFamily={mono}>
          <text
            x="26"
            y="220"
            fontSize="11"
            fontWeight="600"
            fill="currentColor"
          >
            slot 101: illustrative Geyser plugin events
          </text>
          {events.map((event, i) => (
            <g key={event.label} opacity={event.abandoned ? 0.45 : 1}>
              <rect
                x={26 + i * 122}
                y="234"
                width="116"
                height="30"
                rx="4"
                fill={
                  event.confirmed
                    ? "#0F2E24"
                    : event.marker
                      ? "#1D222A"
                      : "#161A20"
                }
                stroke={
                  event.confirmed
                    ? "#14F195"
                    : event.marker
                      ? "currentColor"
                      : "#272D36"
                }
                strokeDasharray={event.abandoned ? "3 3" : undefined}
              />
              <text
                x={84 + i * 122}
                y="253"
                fontSize="10"
                textAnchor="middle"
                fill={event.confirmed ? "#14F195" : "currentColor"}
              >
                {event.label}
              </text>
            </g>
          ))}
          <text x="26" y="290" fontSize="10.5" fill="#FF8080">
            key = slot: transactions from both banks are merged into one block
          </text>
          <text x="26" y="308" fontSize="10.5" fill="#14F195">
            key = (slot, bank_id): keep bank 12 once Confirmed, drop bank 11
          </text>
          <text x="26" y="330" fontSize="10" fill="#79828F">
            bank_id is local to one validator: buffer per connection and
            reconcile providers on the blockhash
          </text>
        </g>
      </svg>
    </Figure>
  );
}
