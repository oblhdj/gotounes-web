"use client";

import { FormEvent, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase";
import { ToastMessage } from "@/components/toast-message";

type Props = {
  destinationId: string;
};

const REPORT_TYPES = ["scam", "danger", "closed", "wrong_price"] as const;

export function ReportProblemModal({ destinationId }: Props) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<(typeof REPORT_TYPES)[number]>("danger");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setStatus("Please sign in before reporting a problem.");
      setSubmitting(false);
      return;
    }

    const { error } = await supabase.from("reports").insert({
      destination_id: destinationId,
      user_id: user.id,
      type,
      note: note.trim() || null,
    });

    if (error) {
      setStatus("Unable to send your report right now.");
      setSubmitting(false);
      return;
    }

    setStatus("Report submitted. Thank you for helping keep GoTounes safe.");
    setSubmitting(false);
    setNote("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-[#F5A623] px-4 py-2 text-sm font-semibold text-[#7a5300] transition hover:bg-[#fff6e5]"
      >
        <AlertTriangle size={16} /> Report a problem
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#1A1A1A]">Report a problem</h3>
              <button type="button" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-black/5">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Type</label>
                <select
                  value={type}
                  onChange={(event) => setType(event.target.value as (typeof REPORT_TYPES)[number])}
                  className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
                >
                  {REPORT_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-[#1A1A1A]">Note</label>
                <textarea
                  rows={4}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Share what happened"
                  className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#00A86B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#007a4f]"
              >
                {submitting ? "Sending..." : "Submit report"}
              </button>

              {status ? <ToastMessage tone="info" message={status} /> : null}
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
