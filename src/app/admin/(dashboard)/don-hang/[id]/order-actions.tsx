"use client";
import { IconArrowRight } from "@tabler/icons-react";
import { useFormStatus } from "react-dom";
import { updateOrderStatusAction } from "@/features/admin-orders/order-status.action";
import {
  allowedNextOrderStatuses,
  type OrderStatus,
} from "@/features/orders/order.types";

const titles = {
  pending: "Tiếp nhận",
  confirmed: "Xác nhận đơn",
  shipping: "Bắt đầu giao",
  completed: "Hoàn tất đơn",
  cancelled: "Hủy đơn",
};
function Buttons({ status }: { status: OrderStatus }) {
  const { pending } = useFormStatus();
  return allowedNextOrderStatuses[status].map((next) => (
    <button
      key={next}
      type="submit"
      disabled={pending}
      name="status"
      value={next}
      className={next === "cancelled" ? "btn btn-danger" : "btn btn-primary"}
    >
      {titles[next]}
      {next !== "cancelled" && <IconArrowRight size={17} />}
    </button>
  ));
}
export function OrderActions({
  id,
  status,
  code,
}: {
  id: string;
  status: OrderStatus;
  code: string;
}) {
  if (!allowedNextOrderStatuses[status].length) return null;
  return (
    <form
      className="card-footer order-buttons"
      action={updateOrderStatusAction}
      onSubmit={(event) => {
        const next = (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
          "value",
        );
        if (
          (next === "cancelled" || next === "completed") &&
          !window.confirm(
            `${titles[next]} ${code}? Bạn không thể hoàn tác bước này.`,
          )
        )
          event.preventDefault();
      }}
    >
      <input type="hidden" name="orderId" value={id} />
      <Buttons status={status} />
    </form>
  );
}
