"use client";

import { useToast } from "@/components/toast-provider";

export default function ShareButton({ name }: { name: string }) {
  const { toast } = useToast();

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast("لینک محصول کپی شد", "success");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast("لینک محصول کپی شد", "success");
      } catch {
        // user cancelled share
      }
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="h-10 px-4 t-btn border t-border t-surface t-muted text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:border-[var(--brand)] hover:text-[var(--brand)] transition"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
      </svg>
      اشتراک‌گذاری
    </button>
  );
}
