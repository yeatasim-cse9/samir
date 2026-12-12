import Image from "next/image";
import { ArrowRight } from "lucide-react";

/**
 * Museum-grade matte carbon (#0B111E) topographic specimen frame showcasing
 * living pure-vector contour lines, the real Pangea Atlas brand lockup,
 * and the 3-stage platform pipeline.
 */
export function TopographicSpecimen() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-[#0B111E] text-[#F8FAFC] dark:border-white/15">
      {/* Living Pure-Vector Topographic Contour Background (0 external requests) */}
      <div className="relative flex min-h-[290px] items-center justify-center px-6 py-10 sm:min-h-[340px] sm:px-10">
        <svg
          viewBox="0 0 480 340"
          fill="none"
          aria-hidden="true"
          className="topo-svg-drift pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] opacity-[0.26]"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            pathLength={100}
            d="M-30 72 C65 30, 145 112, 240 68 C335 24, 415 88, 510 46"
            stroke="#60A5FA"
            strokeWidth="1"
            className="topo-contour-path"
            style={{ animationDelay: "0ms" }}
          />
          <path
            pathLength={100}
            d="M-30 112 C75 68, 155 152, 248 106 C340 60, 420 124, 510 86"
            stroke="#94A3B8"
            strokeWidth="0.9"
            className="topo-contour-path"
            style={{ animationDelay: "120ms" }}
          />
          <path
            pathLength={100}
            d="M-30 154 C85 112, 165 190, 255 148 C345 106, 422 162, 510 126"
            stroke="#60A5FA"
            strokeWidth="0.9"
            className="topo-contour-path"
            style={{ animationDelay: "240ms" }}
          />
          <path
            pathLength={100}
            d="M-30 198 C90 158, 175 234, 265 192 C355 150, 428 202, 510 172"
            stroke="#94A3B8"
            strokeWidth="0.85"
            className="topo-contour-path"
            style={{ animationDelay: "360ms" }}
          />
          <path
            pathLength={100}
            d="M-30 242 C92 206, 185 278, 272 238 C360 198, 434 246, 510 218"
            stroke="#60A5FA"
            strokeWidth="0.85"
            className="topo-contour-path"
            style={{ animationDelay: "480ms" }}
          />
          <path
            pathLength={100}
            d="M-30 286 C96 254, 192 316, 278 282 C365 248, 440 288, 510 264"
            stroke="#94A3B8"
            strokeWidth="0.8"
            className="topo-contour-path"
            style={{ animationDelay: "600ms" }}
          />
          <circle
            cx="240"
            cy="170"
            r="128"
            stroke="#38BDF8"
            strokeOpacity="0.35"
            strokeWidth="0.8"
            strokeDasharray="3 5"
          />
        </svg>

        {/* Centered Real Pangea Atlas Full Brand Lockup */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="overflow-hidden rounded-2xl bg-[#0B111E] ring-1 ring-white/10">
            <Image
              src="/brand/pangea-atlas-logo.jpg"
              alt="Pangea Atlas"
              width={208}
              height={208}
              className="h-44 w-44 object-contain sm:h-52 sm:w-52"
            />
          </div>
        </div>
      </div>

      {/* Hairline Architectural 3-Stage Pipeline Strip */}
      <div className="border-t border-white/10 bg-[#080D17] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[#C2CAD6] sm:justify-between sm:text-[11px]">
          <span className="text-[#F8FAFC]">LESSON</span>
          <ArrowRight
            className="h-3 w-3 shrink-0 text-[#60A5FA]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span className="text-[#F8FAFC]">SANDBOXED 3D LAB</span>
          <ArrowRight
            className="h-3 w-3 shrink-0 text-[#60A5FA]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span className="text-[#34D399]">PROGRESS</span>
        </div>
      </div>
    </div>
  );
}
