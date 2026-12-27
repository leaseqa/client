"use client";

import { useEffect } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

export type ToastType = "success" | "error";

export type ToastData = {
  show: boolean;
  message: string;
  type: ToastType;
};

type ToastNotificationProps = {
  toast: ToastData;
  onClose: () => void;
};

const ICONS = {
  success: <CircleCheck size={20} aria-hidden="true"/>,
  error: <CircleAlert size={20} aria-hidden="true"/>,
};

export default function ToastNotification({ toast, onClose }: ToastNotificationProps) {
  useEffect(() => {
    if ( toast.show ) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show, onClose]);

  if ( !toast.show ) return null;

  // Announced: an error interrupts, a confirmation waits its turn. The toast
  // used to be silent to screen readers, and its close button had no name.
  return (
    <div className="toast-wrapper">
      <div
        className={`toast-panel toast-panel-${toast.type}`}
        role={toast.type === "error" ? "alert" : "status"}
      >
        <div className="toast-panel-icon">{ICONS[toast.type]}</div>
        <div className="toast-panel-message">{toast.message}</div>
        <button
          type="button"
          onClick={onClose}
          className="toast-panel-close"
          aria-label="Dismiss notification"
        >
          <X size={16} aria-hidden="true"/>
        </button>
      </div>
    </div>
  );
}
