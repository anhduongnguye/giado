"use client";

export default function StorefrontError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-5xl space-y-4 px-6 py-16">
      <h1 className="text-2xl font-semibold">Không thể tải thông tin cửa hàng</h1>
      <button
        className="rounded border px-4 py-2"
        type="button"
        onClick={() => retry()}
      >
        Thử lại
      </button>
    </main>
  );
}
