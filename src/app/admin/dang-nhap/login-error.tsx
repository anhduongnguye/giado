"use client";

import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import styles from "./login.module.css";

export function LoginError({ message }: { message: string }) {
  useEffect(() => {
    toast.error(message, { id: "admin-login" });
  }, [message]);

  return (
    <>
      <Toaster
        position="top-center"
        richColors
        closeButton
        containerAriaLabel="Thông báo"
        toastOptions={{ closeButtonAriaLabel: "Đóng thông báo" }}
      />
      <span id="login-error" className="sr-only">
        {message}
      </span>
      <noscript>
        <p className={styles.notice}>{message}</p>
      </noscript>
    </>
  );
}
