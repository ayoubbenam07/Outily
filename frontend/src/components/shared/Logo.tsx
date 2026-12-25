import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  inverted?: boolean;
  className?: string;
}

export function Logo({ href = "/", inverted = false, className }: LogoProps) {
  const wordmark = (
    <img
      src="/images/outily-logo.png"
      alt="outily"
      className={cn(
        "h-5 w-auto select-none object-contain sm:h-[24px]",
        inverted && "brightness-0 invert",
        className
      )}
    />
  );

  if (!href) return wordmark;
  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {wordmark}
    </Link>
  );
}
