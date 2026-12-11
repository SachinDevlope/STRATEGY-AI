"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { toggleWaitlistAction, type WaitlistState } from "@/app/pricing/actions";

function Submit({ joined }: { joined: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        joined
          ? "w-full h-12 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container disabled:opacity-60 transition-colors"
          : "w-full h-12 rounded-lg bg-primary text-on-primary font-medium btn-glow hover:bg-primary-fixed disabled:opacity-60 transition-colors"
      }
    >
      {pending ? "Please wait…" : joined ? "Leave the waitlist" : "Join the Pro waitlist"}
    </button>
  );
}

export default function WaitlistButton({ joined }: { joined: boolean }) {
  const [state, action] = useActionState<WaitlistState>(toggleWaitlistAction, { joined, error: null });
  return (
    <form action={action} className="flex flex-col gap-3">
      <p role="status" className="text-body-sm text-on-surface-variant min-h-5">
        {state.joined ? "You're on the list. We'll email you when Pro launches." : ""}
      </p>
      {state.error ? (
        <p role="alert" className="text-body-sm text-error">{state.error}</p>
      ) : null}
      <Submit joined={state.joined} />
    </form>
  );
}
