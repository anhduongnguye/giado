import Image from "next/image";

export function MakiLogo() {
  return (
    <span className="inline-flex shrink-0 items-center gap-2.5 font-['Be_Vietnam_Pro',sans-serif]">
      <span className="relative size-12 xl:size-14">
        <Image src="/images/maki-drum.svg" alt="" fill sizes="64px" priority />
        <span className="absolute inset-[14%]">
          <Image
            src="/images/maki-flag.svg"
            alt=""
            fill
            sizes="36px"
            priority
          />
        </span>
      </span>
      <span className="text-[34px] leading-none font-bold tracking-[0.045em] xl:text-[40px]">
        MAKI
      </span>
    </span>
  );
}
