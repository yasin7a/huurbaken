"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { STATUSES, STATUS_LABEL, type LeadStatus } from "@/lib/lead-status";
import { deleteLead, updateStatus } from "./actions";

const TONE: Record<LeadStatus, string> = {
  new: "border-beacon bg-beacon text-on-beacon",
  contacted: "border-ink/30 bg-sand text-ink",
  offer_sent: "border-ink bg-night text-paper",
  closed: "border-ink/30 bg-paper text-ink",
  rejected: "border-ink/20 bg-paper text-muted line-through",
};

// controlled on purpose: a <form action> would reset the select to its old value after saving
export function StatusSelect({ id, status }: { id: string; status: LeadStatus }) {
  const router = useRouter();
  const [value, setValue] = useState<LeadStatus>(status);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function change(next: LeadStatus) {
    const previous = value;
    setValue(next);
    setFailed(false);
    startTransition(async () => {
      const res = await updateStatus(id, next);
      if (!res.ok) {
        setValue(previous);
        setFailed(true);
      }
      router.refresh(); // counters and filters follow the new status
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <label className="sr-only" htmlFor={`status-${id}`}>
        Status
      </label>
      <select
        id={`status-${id}`}
        value={value}
        disabled={pending}
        onChange={(e) => change(e.target.value as LeadStatus)}
        className={`cursor-pointer rounded-full border px-3 py-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] uppercase transition-opacity disabled:cursor-wait disabled:opacity-60 ${TONE[value]}`}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <span aria-live="polite" className="text-[0.6875rem] text-muted">
        {pending ? "Saving…" : failed ? <span className="text-error">Not saved, try again</span> : null}
      </span>
    </div>
  );
}

export function DeleteButton({ id, reference }: { id: string; reference: string }) {
  return (
    <form
      action={deleteLead}
      onSubmit={(e) => {
        if (!confirm(`Delete lead ${reference}? This can't be undone.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-xs text-muted underline-offset-4 hover:text-error hover:underline">
        Delete
      </button>
    </form>
  );
}

const AUTO_REFRESH_MS = 30_000;

// re-fetches the list every 30s while the tab is visible, and when you come back to it
export function RefreshControl() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [updatedAt, setUpdatedAt] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      startTransition(() => router.refresh());
      setUpdatedAt(new Date());
    };
    const timer = setInterval(refresh, AUTO_REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-xs text-muted sm:inline" suppressHydrationWarning>
        Updated {updatedAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
      </span>
      <button
        type="button"
        onClick={() => {
          startTransition(() => router.refresh());
          setUpdatedAt(new Date());
        }}
        disabled={pending}
        className="rounded-full border border-ink/25 px-4 py-2 text-[0.6875rem] font-semibold tracking-[0.14em] uppercase hover:border-ink disabled:opacity-60"
      >
        {pending ? "Refreshing…" : "Refresh"}
      </button>
    </div>
  );
}
