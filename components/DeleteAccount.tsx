"use client";

import { useState, useTransition } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { deleteAccountAction } from "@/app/dashboard/account/actions";

export default function DeleteAccount({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    setOpen(false);
    setError(null);
    startTransition(async () => {
      // Success signs out and redirects, so only a failure comes back.
      const result = await deleteAccountAction();
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {error ? (
        <p role="alert" className="text-body-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={pending}
        className="h-11 inline-flex items-center gap-2 px-4 rounded-lg bg-error text-white text-body-sm font-medium hover:bg-[#912018] disabled:opacity-60 disabled:cursor-wait transition-colors"
      >
        <span aria-hidden className="material-symbols-outlined text-[18px]">delete_forever</span>
        {pending ? "Deleting…" : "Delete my account"}
      </button>
      <ConfirmDialog
        open={open}
        tone="danger"
        icon="delete_forever"
        title="Delete your account?"
        body={
          <>
            This permanently deletes <strong className="text-ink break-all">{email}</strong> and
            all its resumes, analyses, uploaded PDFs, interviews and STAR stories. It can&apos;t be
            undone. Download a copy first if you want one.
          </>
        }
        confirmLabel="Delete everything"
        cancelLabel="Keep my account"
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}
