type StoreIntroductionProps = {
  name: string;
  description: string;
};

export function StoreIntroduction({ name, description }: StoreIntroductionProps) {
  return (
    <header className="space-y-4">
      <h1 className="text-3xl font-semibold sm:text-4xl">{name}</h1>
      <p className="max-w-xl text-base leading-relaxed text-neutral-600">
        {description}
      </p>
    </header>
  );
}
