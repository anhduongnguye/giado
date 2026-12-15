import Image from "next/image";

export function MakiLogo({
  drum,
  flag,
  className,
}: {
  drum: string;
  flag: string;
  className?: string;
}) {
  return (
    <span className={`relative inline-block ${className ?? ""}`}>
      <Image src={drum} alt="" fill sizes="64px" priority />
      <span className="absolute inset-[14%]">
        <Image src={flag} alt="" fill sizes="36px" priority />
      </span>
    </span>
  );
}
