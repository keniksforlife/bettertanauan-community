import { useState, useEffect, useRef } from "preact/hooks";
import { Copy, Printer, Check } from "lucide-react";
import { route } from "./routes";
import type { Translate } from "./guide";

export function Tools({ id, t }: { id: string; t: Translate }) {
  const [state, set] = useState(""),
    field = useRef<HTMLInputElement>(null);
  // Never copy a hosting query string, credentials, local path, draft or input.
  const link =
    location.protocol === "file:"
      ? route(id)
      : location.origin + location.pathname + route(id);
  useEffect(() => {
    if (state === "manual") field.current?.select();
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      set("copied");
    } catch {
      set("manual");
    }
  }
  return (
    <div className="share">
      <div className="buttons4">
        <button onClick={copy}>
          {state === "copied" ? <Check size={16} /> : <Copy size={16} />}
          {location.protocol === "file:"
            ? t("Copy section link", "Kopyahin ang bahagi")
            : t("Copy link", "Kopyahin ang link")}
        </button>
        <button onClick={() => window.print()}>
          <Printer size={16} />
          {t("Print / PDF", "I-print / PDF")}
        </button>
      </div>
      {state === "manual" && (
        <label>
          {t("Select and copy", "Piliin at kopyahin")}
          <input
            ref={field}
            readOnly
            value={link}
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
      )}
      <div className="fine" role="status">
        {state === "copied" && t("Copied. ", "Nakopya. ")}
        {state &&
          (location.protocol === "file:"
            ? t(
                "Use after the file name in this copy.",
                "Idagdag sa pangalan ng file sa kopyang ito.",
              )
            : t("Access stays private.", "Pribado pa rin ang access."))}
      </div>
    </div>
  );
}
