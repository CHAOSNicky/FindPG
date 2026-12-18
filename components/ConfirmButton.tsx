"use client";
import { useFormStatus } from "react-dom";

/** A submit button that asks "Are you sure?" first. */
export default function ConfirmButton({ children, message, className = "btn small danger" }: {
  children: React.ReactNode; message: string; className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}
    >
      {children}
    </button>
  );
}
