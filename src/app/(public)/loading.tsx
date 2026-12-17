export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <p role="status" className="text-sm text-stone-600">
        Đang tải nội dung…
      </p>
      <div className="mt-5 h-40 rounded-xl bg-stone-100 motion-safe:animate-pulse" />
    </main>
  );
}
