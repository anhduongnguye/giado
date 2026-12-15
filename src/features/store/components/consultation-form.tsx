"use client";

import { useActionState } from "react";
import { requestConsultation } from "../consultation.action";

export function ConsultationForm() {
  const [result, submit, pending] = useActionState(requestConsultation, null);

  return (
    <form action={submit} className="relative w-full max-w-lg">
      <div className="flex rounded-full bg-white p-1.5 shadow-lg shadow-red-950/15">
        <input
          type="tel"
          id="maki-phone"
          name="phone"
          autoComplete="tel"
          required
          maxLength={20}
          pattern="(0|\+84)[ .\-]?[35789]([ .\-]?[0-9]){8}"
          title="Nhập số di động Việt Nam, ví dụ 0912 345 678"
          aria-label="Số điện thoại cần tư vấn"
          placeholder="Số điện thoại"
          className="min-w-0 flex-1 scroll-mt-32 rounded-full px-3 py-2.5 text-base text-stone-900 placeholder:text-sm placeholder:text-stone-500 focus:outline-none sm:px-4"
        />
        <button
          type="submit"
          disabled={pending}
          className="flex cursor-pointer items-center justify-center rounded-full bg-[#ac1418] px-4 text-[13px] font-semibold text-white transition hover:bg-[#800c10] disabled:cursor-wait sm:px-5 sm:text-sm"
        >
          {pending ? "Đang gửi…" : "Nhận tư vấn"}
        </button>
      </div>
      <p role="status" className="mt-2 text-sm empty:hidden lg:absolute">
        {pending ? "" : result?.message}
      </p>
    </form>
  );
}
