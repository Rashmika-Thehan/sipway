import Image from "next/image";

// Shows the black logo in light theme and the white logo in dark theme.
export function Logo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <>
      <Image
        src="/brand/sipway-horizontal-black.svg"
        alt="Sipway"
        width={731}
        height={212}
        unoptimized
        priority
        className={`${className} dark:hidden`}
      />
      <Image
        src="/brand/sipway-horizontal-white.svg"
        alt="Sipway"
        width={731}
        height={212}
        unoptimized
        priority
        className={`${className} hidden dark:block`}
      />
    </>
  );
}
