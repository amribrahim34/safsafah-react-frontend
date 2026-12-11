import { useEffect, useRef } from "react";

interface ErrorToastProps {
  message: string;
  onClose: () => void;
  /** Milliseconds before it dismisses itself. */
  duration?: number;
}

/**
 * Error toast notification that auto-dismisses
 */
export default function ErrorToast({ message, onClose, duration = 4000 }: ErrorToastProps) {
  // Callers usually pass a new function on every render. Keeping the latest one in a ref
  // stops each re-render from restarting the countdown.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const timer = setTimeout(() => onCloseRef.current(), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="bg-red-500 text-white px-6 py-4 rounded-2xl shadow-lg flex items-center gap-3 min-w-[300px] max-w-md">
        <div className="text-2xl">✕</div>
        <div className="flex-1 font-semibold">{message}</div>
      </div>
    </div>
  );
}
