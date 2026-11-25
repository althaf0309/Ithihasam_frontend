import { PauseCircle } from "lucide-react";

import { useLang } from "@/contexts/LangContext";

interface Props {
  note: string;
  noteMl?: string;
  className?: string;
}

/**
 * Says plainly that a city is not taking bookings right now.
 *
 * Shown instead of the enquiry form rather than beside it. A form that still
 * accepts submissions for a paused city would collect requests nobody is going
 * to act on, which is worse for the customer than being told no: they would
 * wait for a call that never comes.
 *
 * The page keeps all of its content. Removing or noindexing it would throw
 * away rankings that take months to rebuild, and someone searching for
 * furniture rental in the city should still find the page and see what is
 * offered, with an honest note about availability.
 */
export function BookingPausedNotice({ note, noteMl, className = "" }: Props) {
  const { lang } = useLang();
  const text = lang === "ml" && noteMl ? noteMl : note;

  return (
    <div
      role="status"
      className={`flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 ${className}`}
    >
      <PauseCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
      <div>
        <p className="font-semibold text-foreground">
          {lang === "ml" ? "ബുക്കിംഗ് താൽക്കാലികമായി നിർത്തിവച്ചു" : "Bookings paused in this city"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
