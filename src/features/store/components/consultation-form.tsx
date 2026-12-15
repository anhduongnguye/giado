"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { requestConsultation } from "../consultation.action";

const toastId = "consultation";

export function ConsultationForm() {
  const [phone, setPhone] = useState("");
  const [, submit, pending] = useActionState(
    async (_: null, data: FormData) => {
      toast.loading("Đang gửi yêu cầu tư vấn…", { id: toastId });
      try {
        const result = await requestConsultation(null, data);
        if (result.success) {
          setPhone("");
          toast.success(result.message, { id: toastId });
        } else {
          toast.error(result.message, { id: toastId });
        }
      } catch {
        toast.error(
          "Không thể gửi yêu cầu. Vui lòng kiểm tra kết nối và thử lại.",
          { id: toastId },
        );
      }
      return null;
    },
    null,
  );

  return (
    <form action={submit} className="relative w-full max-w-lg">
      <div className="flex rounded-full bg-white p-1.5 shadow-lg shadow-red-950/15">
        <input
          type="tel"
          id="maki-phone"
          name="phone"
          autoComplete="tel"
          value={phone}
          readOnly={pending}
          onChange={(event) => setPhone(event.target.value)}
          onInvalid={(event) => {
            event.preventDefault();
            event.currentTarget.focus();
            toast.error(
              event.currentTarget.validity.valueMissing
                ? "Vui lòng nhập số điện thoại."
                : "Số điện thoại chưa hợp lệ. Ví dụ 0912 345 678.",
              { id: toastId },
            );
          }}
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
    </form>
  );
}
