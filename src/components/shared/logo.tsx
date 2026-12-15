import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  showText?: boolean;
  className?: string;
}

export function BoutikiLogo({
  href = "/",
  size = "md",
  variant = "dark",
  showText = true,
  className,
}: LogoProps) {
  const iconSizes = {
    sm: "h-8 w-8 rounded-lg",
    md: "h-9 w-9 rounded-xl",
    lg: "h-11 w-11 rounded-2xl",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center bg-gradient-to-br from-[#7456FF] via-[#5B3CF5] to-[#4222D0] shadow-[0_6px_16px_-3px_rgba(91,60,245,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-200 group-hover:scale-105",
          iconSizes[size]
        )}
      >
        {/* Smiling shopping bag icon matching Boutiki mockups */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-[72%] w-[72%]"
          aria-hidden="true"
        >
          <path
            d="M11 11V9C11 6.23858 13.2386 4 16 4C18.7614 4 21 6.23858 21 9V11"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect
            x="6"
            y="10.5"
            width="20"
            height="17"
            rx="4.5"
            fill="white"
            fillOpacity="0.16"
            stroke="white"
            strokeWidth="2.2"
          />
          <circle cx="12.5" cy="17.5" r="1.35" fill="white" />
          <circle cx="19.5" cy="17.5" r="1.35" fill="white" />
          <path
            d="M12.2 21.2C13.3 22.8 18.7 22.8 19.8 21.2"
            stroke="white"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText && (
        <span
          className={cn(
            "font-extrabold tracking-tight",
            textSizes[size],
            variant === "light" ? "text-white" : "text-[#16192C]"
          )}
        >
          {siteConfig.name}
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
