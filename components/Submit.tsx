"use client";
import { useFormStatus } from "react-dom";

export default function Submit({ children, className = "btn primary", pendingText }: {
  children: React.ReactNode; className?: string; pendingText?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending}>
      {pending ? pendingText ?? "Please wait…" : children}
    </button>
  );
}
