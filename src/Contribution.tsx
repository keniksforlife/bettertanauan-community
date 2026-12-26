import community from "../data/community.json";
import { useState, useRef, useLayoutEffect } from "preact/hooks";
import {
  Download,
  LockKeyhole,
  Save,
  Trash2,
  RotateCcw,
  FileUp,
} from "lucide-react";
import { makeDraft, validateDraft, key, maxBytes, parseDraft } from "./draft";
import type { Draft } from "./draft";
import { download, type Translate } from "./guide";
import data from "../data/guide.json";
const targets = [
  "new",
  ...community.cards.map((r) => r.id),
  ...data.records.map((r) => r.id),
  ...data.barangays.map((b) => b.code),
];
const same = (a: Draft, b: Draft) =>
  a.entry === b.entry && a.proposal === b.proposal && a.source === b.source;
function loadSaved() {
  try {
    const raw = localStorage.getItem(key);
    return raw ? parseDraft(raw, targets) : null;
  } catch {
    return undefined;
  }
}
export default function Contribution({
  t,
  entry,
  dirty,
}: {
  t: Translate;
  entry: string;
  dirty: (flag: boolean) => void;
}) {
  const [d, set] = useState(() => makeDraft(entry));
  const [saved, remember] = useState(loadSaved);
  const [preview, show] = useState(false),
    [errors, warn] = useState(false),
    [message, notify] = useState("");
  const [decision, confirm] = useState<
    "" | "remove" | "restore" | "save" | "import"
  >("");
  const [pending, stage] = useState<Draft | null>(null);
  const scroll = useRef<HTMLDivElement>(null),
    file = useRef<HTMLInputElement>(null),
    firstField = useRef<HTMLTextAreaElement>(null),
    secondField = useRef<HTMLInputElement>(null);
  const changes = Boolean(d.proposal || d.source) && !(saved && same(d, saved));
  const invalid = validateDraft(d, targets);
  const issues = {
    format: t(
      "Choose a valid entry in Tanauan, Leyte.",
      "Pumili ng wastong tala sa Tanauan, Leyte.",
    ),
    proposal: t(
      "Describe the public change in 10 to 600 characters.",
      "Ilarawan ang pagbabago sa 10 hanggang 600 karakter.",
    ),
    source: t(
      "Add a source title and date or public link, 6 to 240 characters.",
      "Maglagay ng pamagat at petsa o link ng sanggunian, 6 hanggang 240 karakter.",
    ),
    unsafe: t(
      "Remove private details, long numbers, markup or references outside Tanauan, Leyte.",
      "Alisin ang pribadong detalye, mahabang numero, markup o impormasyon sa labas ng Tanauan, Leyte.",
    ),
    link: t(
      "Under Public source, enter a .gov.ph HTTPS link or the publication title and date.",
      "Sa pampublikong sanggunian, ilagay ang HTTPS link na .gov.ph o ang pamagat at petsa ng publikasyon.",
    ),
  };
  useLayoutEffect(() => {
    dirty(changes);
  }, [changes, dirty]);
  const focusTop = () => requestAnimationFrame(() => scroll.current?.focus());
  function edit(patch: Partial<Draft>) {
    set({ ...d, ...patch });
    warn(false);
    notify("");
    confirm("");
  }
  function load(value: Draft) {
    set(value);
    show(false);
    warn(false);
    confirm("");
    stage(null);
    notify(
      t(
        "Draft restored for editing. Nothing sent.",
        "Naibalik ang burador. Walang ipinadala.",
      ),
    );
    focusTop();
  }
  function save() {
    if (invalid || !preview) return;
    try {
      localStorage.setItem(key, JSON.stringify(d));
      const copy = loadSaved();
      if (!copy || !same(copy, d)) throw Error();
      remember(copy);
      notify(
        t(
          "Saved in this browser. Nothing sent.",
          "Nai-save sa browser na ito. Walang ipinadala.",
        ),
      );
    } catch {
      notify(
        t(
          "Browser storage unavailable. Export a copy instead.",
          "Hindi ma-save sa browser. Mag-export ng kopya.",
        ),
      );
    }
    confirm("");
  }
  function erase() {
    try {
      localStorage.removeItem(key);
      remember(null);
      if (saved && same(d, saved)) {
        set(makeDraft(entry));
        show(false);
        warn(false);
      }
      notify(
        t(
          "Browser copy deleted. Downloaded files stay on your device.",
          "Nabura ang kopya sa browser. Nasa device pa rin ang mga na-download.",
        ),
      );
    } catch {
      notify(
        t(
          "Could not delete. Check browser storage settings.",
          "Hindi mabura. Suriin ang mga setting ng browser.",
        ),
      );
    }
    confirm("");
    focusTop();
  }
  async function restoreFile(f: File) {
    try {
      if (f.size > maxBytes || !f.name.toLowerCase().endsWith(".json"))
        throw Error();
      const obj = parseDraft(await f.text(), targets);
      if (changes) {
        stage(obj);
        ask("import");
      } else load(obj);
    } catch {
      notify(
        t(
          "Unable to open. Choose a valid BetterTanauan v2 draft JSON up to 12 KB. Your current draft is unchanged.",
          "Pumili ng wastong BetterTanauan v2 draft JSON na hanggang 12 KB. Hindi nabago ang burador.",
        ),
      );
    }
  }
  const title = (id: string) =>
    community.cards.find((r) => r.id === id)?.provider ??
    data.records.find((r) => r.id === id)?.title ??
    data.barangays.find((b) => b.code === id)?.name ??
    t("New public entry", "Bagong pampublikong tala");
  const ask = (action: typeof decision) => {
    confirm(action);
    notify("");
    requestAnimationFrame(() => document.getElementById("decision")?.focus());
  };
  return (
    <section aria-label={t("Local draft", "Lokal na burador")}>
      <div className="notice" tabIndex={-1} ref={scroll}>
        <LockKeyhole size={16} />{" "}
        <strong>
          {t(
            "Local draft · No submission",
            "Lokal na burador · Walang ipapadala",
          )}
        </strong>
        <p>
          {t(
            "Only public facts. No names of individuals, private contacts, IDs, account numbers or documents. Nothing goes to a reviewer or office.",
            "Pampublikong impormasyon lamang. Huwag isama ang pangalan ng tao, personal na kontak, ID, numero ng account o dokumento. Walang ipapadala sa tagasuri o opisina.",
          )}
        </p>
      </div>
      <p className="fine">
        {t(
          "Want to share a public correction?",
          "Nais magbahagi ng pampublikong pagwawasto?",
        )}{" "}
        <a
          href="https://github.com/keniksforlife/bettertanauan-community/issues/new?template=resident-correction.yml"
          target="_blank"
          rel="noreferrer"
        >
          {t(
            "Open the public GitHub issue form",
            "Buksan ang pampublikong GitHub issue form",
          )}
        </a>
        .{" "}
        {t(
          "GitHub account required. Do not include private information; this draft is not transmitted.",
          "Kailangan ng GitHub account. Huwag magbahagi ng pribadong impormasyon; hindi ipinapadala ang burador na ito.",
        )}
      </p>
      {!preview ? (
        <>
          <label>
            {t("What would you like to change?", "Ano ang nais mong baguhin?")}
            <select
              value={d.entry}
              onChange={(e) => edit({ entry: e.target.value })}
            >
              <option value="new">
                {t("Add a public entry", "Magdagdag ng pampublikong tala")}
              </option>
              <optgroup
                label={t(
                  "Correct an office or service",
                  "Iwasto ang opisina o serbisyo",
                )}
              >
                {community.cards.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.provider}
                  </option>
                ))}
                {data.records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t("Correct a barangay", "Iwasto ang barangay")}>
                {data.barangays.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <label>
            {d.entry === "new"
              ? t(
                  "New entry name and description",
                  "Pangalan at paglalarawan ng bagong tala",
                )
              : t("Suggested correction", "Mungkahing pagwawasto")}
            <textarea
              ref={firstField}
              value={d.proposal}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              rows={4}
              maxLength={600}
              aria-invalid={errors && invalid === "proposal"}
              aria-describedby="count problem"
              onInput={(e) => edit({ proposal: e.currentTarget.value })}
            />
          </label>
          <small id="count">
            {d.proposal.length} / 600 ·{" "}
            {t("10 characters minimum", "Hindi bababa sa 10 karakter")}
          </small>
          <label>
            {t("Public source", "Pampublikong sanggunian")}
            <input
              ref={secondField}
              value={d.source}
              maxLength={240}
              autoComplete="off"
              spellCheck={false}
              aria-describedby="hint problem"
              aria-invalid={errors && invalid === "source"}
              onInput={(e) => edit({ source: e.currentTarget.value })}
            />
          </label>
          <p id="hint" className="fine">
            {t(
              "Use a bulletin title and date, or a public HTTPS .gov.ph link.",
              "Gamitin ang pamagat at petsa ng anunsiyo o pampublikong HTTPS .gov.ph link.",
            )}
          </p>
          <div id="problem" role="alert">
            {errors && invalid && issues[invalid]}
          </div>
          <button
            className="primary"
            onClick={() => {
              if (invalid) {
                warn(true);
                (invalid === "source"
                  ? secondField
                  : firstField
                ).current?.focus();
                return;
              }
              confirm("");
              notify("");
              show(true);
              requestAnimationFrame(() =>
                document.getElementById("draft-title")?.focus(),
              );
            }}
          >
            {t("Preview draft", "Suriin ang burador")}
          </button>
        </>
      ) : (
        <>
          <h3 id="draft-title" tabIndex={-1}>
            {t(
              "Unreviewed draft · not sent",
              "Burador na hindi pa nasusuri · hindi ipinadala",
            )}
          </h3>
          <strong>
            {d.entry === "new"
              ? title(d.entry)
              : t("Correction for ", "Pagwawasto sa ") + title(d.entry)}
          </strong>
          <p className="draft">{d.proposal}</p>
          <b>{t("Public source", "Pampublikong sanggunian")}</b>
          <p>{d.source}</p>
          <p className="fine">
            {t(
              "One saved draft per browser. Anyone with access to this browser can read it. Avoid saving on shared devices. Export makes a separate JSON file.",
              "Isang burador lang ang maiimbak dito. Mababasa ito ng sinumang gumagamit ng browser. Huwag mag-save sa device na ginagamit din ng iba. Hiwalay na JSON file ang export.",
            )}
          </p>
          <button
            className="primary"
            onClick={() =>
              saved !== null && (!saved || !same(d, saved))
                ? ask("save")
                : save()
            }
          >
            <Save size={17} />
            {t("Save in browser", "I-save sa browser")}
          </button>
          <button
            className="inline"
            onClick={() => {
              if (!invalid) download("bettertanauan.draft.json", d);
            }}
          >
            <Download size={17} />
            {t("Export draft", "I-export ang burador")}
          </button>
          <button
            className="inline"
            onClick={() => {
              confirm("");
              show(false);
              notify("");
              requestAnimationFrame(() => firstField.current?.focus());
            }}
          >
            {t("Keep editing", "Baguhin")}
          </button>
        </>
      )}
      <div role="status" className="feedback">
        {message}
      </div>
      {decision && (
        <div className="note" tabIndex={-1} id="decision">
          <strong>
            {decision === "remove"
              ? t(
                  "Delete your saved browser copy?",
                  "Burahin ang kopya sa browser?",
                )
              : decision === "save"
                ? t(
                    "Replace your saved browser copy?",
                    "Palitan ang kopya sa browser?",
                  )
                : t(
                    "Replace the current unsaved draft?",
                    "Palitan ang hindi pa nai-save na burador?",
                  )}
          </strong>
          <br />
          <button
            className="inline"
            onClick={() => {
              if (decision === "remove") erase();
              else if (decision === "save") save();
              else if (decision === "import" && pending) load(pending);
              else if (saved) load(saved);
            }}
          >
            {t("Confirm", "Kumpirmahin")}
          </button>
          <button
            className="inline"
            onClick={() => {
              stage(null);
              confirm("");
            }}
          >
            {t("Cancel", "Kanselahin")}
          </button>
        </div>
      )}
      <div className="restore">
        <h3>{t("Restore a draft", "Ibalik ang burador")}</h3>
        {saved === undefined && (
          <p className="fine">
            {t(
              "No readable saved draft. Storage may be blocked.",
              "Hindi mabasa ang burador. Maaaring nakaharang ang imbakan.",
            )}
          </p>
        )}
        {saved && (
          <button
            className="inline"
            onClick={() => (changes ? ask("restore") : load(saved))}
          >
            <RotateCcw size={17} />
            {t("Resume saved draft", "Ipagpatuloy ang burador")}
          </button>
        )}
        {saved !== null && (
          <button className="inline" onClick={() => ask("remove")}>
            <Trash2 size={17} />
            {t("Delete saved draft", "Burahin ang burador")}
          </button>
        )}
        <input
          hidden
          ref={file}
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void restoreFile(f);
          }}
        />
        <button
          className="inline"
          onClick={() => {
            confirm("");
            file.current?.click();
          }}
        >
          <FileUp size={17} />
          {t("Open draft JSON", "Buksan ang draft JSON")}
        </button>
        <p className="fine">
          {t(
            "Only BetterTanauan v2 draft files up to 12 KB. Read on this device only.",
            "BetterTanauan v2 draft file na hanggang 12 KB lamang. Dito lang ito babasahin.",
          )}
        </p>
      </div>
    </section>
  );
}
