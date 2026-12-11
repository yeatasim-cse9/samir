import Image from "next/image";

interface BrandLogoProps {
  variant?: "mark" | "full";
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const FULL_SIZE_CLASSES = {
  sm: "h-16 w-16 rounded-xl",
  md: "h-24 w-24 rounded-2xl",
  lg: "h-32 w-32 rounded-2xl",
} as const;

export function BrandLogo({
  variant = "mark",
  subtitle,
  size = "md",
  className = "",
}: BrandLogoProps) {
  if (variant === "full") {
    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-[#0B111E] ring-1 ring-white/10 ${FULL_SIZE_CLASSES[size]} ${className}`}
      >
        <Image
          src="/brand/pangea-atlas-logo.jpg"
          alt="Pangea Atlas"
          fill
          sizes="160px"
          className="object-contain"
          priority
        />
      </div>
    );
  }

  return (
    <span className={`inline-flex min-w-0 items-center gap-2.5 ${className}`}>
      <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-[#0B111E] ring-1 ring-black/10 dark:ring-white/15 sm:h-8 sm:w-8">
        <Image
          src="/brand/pangea-atlas-icon.jpg"
          alt="Pangea Atlas mark"
          fill
          sizes="32px"
          className="object-cover"
          priority
        />
      </span>

      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
          Pangea Atlas
        </span>
        {subtitle && (
          <span className="truncate font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
