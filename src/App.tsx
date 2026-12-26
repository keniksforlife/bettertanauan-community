import { Highlights } from "./Highlights";
import { AssumptionPage } from "./Feature";
import { profileParts, profileSections } from "./routes";
import { LocalRow, LocalGuide } from "./LocalGuide";
import {
  schoolCategory,
  localIds,
  localTitle,
  localSearch,
  type Filter,
} from "./local";
import { Tools } from "./Tools";
import community from "../data/community.json";
import {
  ids,
  outsideLeyte,
  servicesMatching,
  readRoute,
  route,
  referrals,
  schoolByCode,
  profileSearch,
} from "./routes";
import {
  Profile,
  Tasks,
  DirectoryBanner,
  EmergencyLine,
  Referral,
  Citation,
} from "./Community";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import {
  ArrowRight,
  ArrowUpRight,
  HeartPulse,
  HandHeart,
  LayoutGrid,
  GraduationCap,
  House,
  BriefcaseBusiness,
  ChevronRight,
  Droplets,
  Globe2,
  IdCard,
  Info,
  Map,
  MapPin,
  Search,
  X,
  Sun,
  Waves,
  Download,
  Landmark,
} from "lucide-react";
import {
  LANGUAGES,
  DEFAULT_LANGUAGE,
  type LanguageType,
} from "./i18n/languages";
import { Coast } from "./Coast";
import { reviewed } from "./export";
import data from "../data/guide.json";

import {
  download as save,
  search as find,
  formatDate,
  type Translate,
} from "./guide";
import Contribution from "./Contribution";
const icons = {
  drop: Droplets,
  card: IdCard,
  bag: BriefcaseBusiness,
  map: Map,
};
export default function App() {
  const [term, setTerm] = useState("");
  const listSearch = useRef<HTMLInputElement>(null);
  const returnTask = useRef("");
  const lastView = useRef("");
  const [lang, language] = useState<LanguageType>(() =>
    location.search === "?lang=fil" ? "fil" : DEFAULT_LANGUAGE,
  );
  const t = (en: string, fil: string) => (lang === "en" ? en : fil);
  const [q, query] = useState(""),
    [trail, nav] = useState<string[]>(() => {
      const first = readRoute(location.hash);
      if (first && history.state?.bt && history.state.stack.at(-1) === first)
        return history.state.stack;
      return first ? [first] : [];
    }),
    [kind, choose] = useState("new"),
    [subquery, filter] = useState("");
  const active = trail.at(-1) || "";
  const [view, part] = profileParts(active);
  const feature = Object.hasOwn(profileSections, view);
  const [chapelTerm, changeChapel] = useState(""),
    [chapelParish, chooseParish] = useState("");
  const localParent = view.startsWith("local/chapel/")
    ? "local/chapels"
    : view.startsWith("local/school/")
      ? "local/schools"
      : "local";
  function jump(target: string) {
    const next = target ? view + "/" + target : view;
    if (next === active) {
      focusSection();
      return;
    }
    const stack = [...trail.slice(0, -1), next];
    history.replaceState(
      history.state?.bt ? { bt: true, stack } : null,
      "",
      route(next),
    );
    nav(stack);
  }
  function focusSection() {
    const heading = modal.current?.querySelector<HTMLElement>(
      part ? "#topic-" + part : "#panelTitle",
    );
    if (!heading) return;
    heading.focus({ preventScroll: true });
    if (part) heading.scrollIntoView({ block: "start" });
    else if (modal.current) modal.current.scrollTop = 0;
  }

  const inDirectory = view === "services" || view.startsWith("services/");
  const isLocal = localIds.includes(view);
  const [schoolTerm, setSchoolTerm] = useState("");
  const [schoolFilter, setSchoolFilter] = useState<Filter>("all");
  const localMatches = q.trim() ? localSearch(q) : [];
  const topics = [
    [
      `#history`,
      /^(history|kasaysayan)( (of |ng )?tanauan(,? leyte)?)?$|^tanauan history$/i,
    ],
    [
      `#products`,
      /^(pottery|buhay chocolate|pasalubong|local products|gawang tanauan)$/i,
    ],
    [`#visit`, /^(tourism|turismo|pasyalan)$/i],
    [
      `#officials`,
      /^(mayor|alkalde|municipal council|mga opisyal ng bayan|town officials)$/i,
    ],
    [`#facts`, /^(population|populasyon|geography|heograpiya|zip code)$/i],
    [
      ``,
      /^(?:(?:about|profile ng|bayan ng) tanauan(?:,? leyte)?|tanauan(?:,? leyte)?(?: profile)?|town profile)$/i,
    ],
  ] as const;
  const town = topics.find(([, pattern]) => pattern.test(q.trim()));
  const about =
    "./about-tanauan/" +
    t("", "fil/") +
    (location.protocol === "file:" ? "index.html" : "") +
    (town?.[0] || "");
  const townLink = (
    <a className="town18" href={about}>
      {t("About Tanauan", "Ang Tanauan")} ›
    </a>
  );
  const category = inDirectory ? view.split("/")[1] || "" : "";
  const dirty = useRef(false);
  const markDirty = (flag: boolean) => {
    dirty.current = flag;
  };
  const discard = () =>
    !dirty.current ||
    window.confirm(
      t(
        "Discard your unsaved changes?",
        "Itapon ang mga pagbabagong hindi pa nai-save?",
      ),
    );
  function sync(stack: string[], replace = false) {
    const next = stack.at(-1) ?? "";
    const state = { bt: true, stack };
    if (replace)
      history.replaceState(
        state,
        "",
        location.pathname + location.search + route(next),
      );
    else history.pushState(state, "", route(next));
    nav(stack);
  }
  function show(next: string) {
    if (!next) {
      if (!discard()) return;
      markDirty(false);
      // Return to the starting screen in one action, including nested draft views.
      const depth = history.state?.bt ? history.state.stack.length : 0;
      if (depth) history.go(-depth);
      else sync([], true);
      return;
    }
    if (next === view) return;
    if (next.startsWith("services") && !inDirectory) setTerm("");
    if (inDirectory && ids.includes(next)) returnTask.current = next;
    if (next === "local/chapels" && !view.startsWith("local/chapel/")) {
      chooseParish("");
      changeChapel(!view ? q : "");
    }
    if (next === "local/schools") {
      setSchoolTerm("");
      setSchoolFilter(!view ? schoolCategory(q) : "all");
    }
    if (next === "barangays") filter("");
    if (view && !history.state?.bt) {
      // A direct link has no in-app home entry behind it.
      const initial = trail[0];
      history.replaceState(
        { bt: true, stack: [] },
        "",
        location.pathname + location.search,
      );
      history.pushState({ bt: true, stack: [initial] }, "", route(initial));
    }
    sync([...trail, next]);
  }
  function back() {
    history.back();
  }
  useLayoutEffect(() => {
    const pop = () => {
      const page = readRoute(location.hash);
      if (page === active) return;
      if (!discard()) {
        sync(trail);
        return;
      }
      markDirty(false);
      const stack = history.state?.stack;
      nav(
        !page
          ? []
          : Array.isArray(stack) && stack.at(-1) === page
            ? stack
            : [page],
      );
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [view, lang, trail]);
  const search = useRef<HTMLInputElement>(null),
    modal = useRef<HTMLDialogElement>(null),
    heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useLayoutEffect(() => {
    if (view) {
      modal.current?.showModal();
      heading.current?.focus();
      modal.current!.scrollTop = 0;
      if (
        isLocal &&
        localIds.includes(lastView.current) &&
        lastView.current !== trail.at(-2)
      ) {
        const target = modal.current!.querySelector<HTMLButtonElement>(
          '[data-local-link="' + lastView.current + '"]',
        );
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "center" });
      }
      if (
        inDirectory &&
        returnTask.current &&
        lastView.current === returnTask.current
      ) {
        const task = modal.current!.querySelector<HTMLButtonElement>(
          '[data-task="' + returnTask.current + '"]',
        );
        task?.focus({ preventScroll: true });
        task?.scrollIntoView({ block: "center" });
      }
    } else {
      modal.current?.close();
    }
    if (feature) focusSection();
    lastView.current = view;
  }, [active]);
  const row = data.records.find((r) => r.id === view);
  const birth = data.records.find((r) => r.id === "birth")!;
  const water = data.records.find((r) => r.id === "water")!;
  const wrongTown = t(
    "This guide covers Tanauan, Leyte. For Tanauan City, Batangas, check the city’s own directory.",
    "Para sa Tanauan, Leyte ang gabay na ito. Para sa Tanauan City, Batangas, tingnan ang direktoryo ng lungsod.",
  );
  const officeTitle = t("Office directory", "Mga opisina");
  const offices =
    !q.trim() || outsideLeyte(q)
      ? []
      : find(q, data).offices.filter(
          (o) =>
            !(
              o.status === "historical" &&
              (referrals(q).some((x) => x.id === "help") ||
                /birth certificate|copy of (my )?birth/i.test(q))
            ),
        );
  const results = view === "offices" ? data.records : offices;
  const places = q.trim() && !outsideLeyte(q) ? profileSearch(q) : [];
  const village = community.profiles.find((b) => b.code === view);
  const referral = community.cards.find((r) => r.id === view);
  const related = q.trim() && !outsideLeyte(q) ? referrals(q) : [];
  const actions = { t, show, lang };
  const heritage = t("Church of Tanauan, Leyte", "Simbahan ng Tanauan, Leyte");
  const groups = [
    ["", t("All", "Lahat"), ids],
    [
      "identity",
      t("IDs & records", "ID at tala"),
      ["birth", "register", "national", "pwd", "voter"],
    ],
    [
      "care",
      t("Health & aid", "Kalusugan at tulong"),
      ["health", "senior", "help", "emergency"],
    ],
    [
      "work",
      t("Study, work & business", "Pag-aaral, trabaho at negosyo"),
      ["study", "work", "business"],
    ],
    [
      "bills",
      t("Utilities & local services", "Tubig, kuryente at iba pa"),
      ["water", "water-help", "waste", "power", "post"],
    ],
  ] as const;
  const serviceHits = servicesMatching(term);
  const tasks = [
    ...(groups.find((g) => g[0] === category) ?? groups[0])[2],
  ].filter((id) => serviceHits.includes(id));
  const viewAll = t("View all services", "Lahat ng serbisyo");
  const groupIcons = [LayoutGrid, IdCard, HeartPulse, GraduationCap, Droplets];
  const openDirectory = (key: string) =>
    show(key ? "services/" + key : "services");
  const noResults = (value: string) =>
    outsideLeyte(value)
      ? wrongTown
      : t(
          "Try a parish, service, barangay or DepEd ID. The school list is incomplete.",
          "Subukan ang pangalan ng parokya, serbisyo, barangay o DepEd ID. Hindi pa kumpleto ang listahan ng mga paaralan.",
        );
  const allPlaces = t("Barangays", "Mga barangay");
  const allServices = t("Services", "Mga serbisyo");
  const reset = () => {
    query("");
    search.current?.focus();
  };
  const openMatches = () => {
    show("barangays");
    filter(q);
  };
  const villageResults = (
    outsideLeyte(subquery) ? [] : profileSearch(subquery)
  ).sort((a, b) => a.name.localeCompare(b.name, "fil"));
  const suggest = t("Suggest an edit", "Magmungkahi"),
    service = water.topic[lang],
    sources = t("Sources & review", "Mga sanggunian at pagsusuri");

  const checked =
    t("Checked ", "Sinuri noong ") + formatDate(data.checked, lang === "fil");
  const status = (s: string) =>
    s === "published"
      ? t("Published source", "May sanggunian")
      : t("Historical only", "Lumang tala");
  const correct = (id = "new") => {
    choose(id);

    show("suggest");
  };
  const payload = reviewed(data);
  const pdfNote = t(
    "This PDF may be unavailable. Confirm the current requirements with the issuing office.",
    "Maaaring hindi mabuksan ang PDF. Itanong sa tanggapang naglabas nito ang kasalukuyang mga kailangan.",
  );
  const citations = (r: typeof birth) => (
    <div className="citations">
      {[
        { title: r.source, url: r.url, publishedDate: r.publishedDate },
        ...r.evidence,
      ].map((e) => (
        <div key={e.url}>
          <a href={e.url} lang="en" target="_blank" rel="noreferrer">
            {e.title}
            <ArrowUpRight size={16} />
          </a>
          {e.publishedDate && (
            <span className="fine">
              {" "}
              · {formatDate(e.publishedDate, lang === "fil")}
            </span>
          )}
          {e.url.includes(".pdf") && <p className="fine">{pdfNote}</p>}
        </div>
      ))}
    </div>
  );
  const officeList = (
    <>
      {" "}
      {results.length > 0 && (
        <div className="rowtitle">
          <Landmark size={22} />
          {view !== "offices" && (
            <h2>{t("Office directory", "Mga opisina")}</h2>
          )}
          <span role="status">
            {results.length}{" "}
            {t(results.length === 1 ? "office" : "offices", "opisina")}
          </span>
        </div>
      )}
      <div className="list">
        {results.map((r) => {
          const Icon = icons[r.icon as keyof typeof icons];
          return (
            <button key={r.id} className="office" onClick={() => show(r.id)}>
              <span className={"icon " + r.icon}>
                <Icon size={23} />
              </span>
              <span className="entry">
                <b>{r.id === "water" ? service : r.title}</b>
                <span>
                  {r.id === "water"
                    ? t("Verify before paying", "Tiyakin bago magbayad")
                    : r.topic[lang]}
                </span>
                {r.status === "historical" ? (
                  <small>
                    {r.id === "civil"
                      ? t("Past campaign", "Nakaraang kampanya")
                      : t("Historical listing", "Lumang tala")}
                  </small>
                ) : (
                  <small className="published">
                    {t("Published source", "May sanggunian")}
                  </small>
                )}
              </span>
              <ChevronRight size={19} />
            </button>
          );
        })}
      </div>
    </>
  );
  const close = t("Close", "Isara");
  const attribution = (
    <p className="fine">
      Philippine Statistics Authority •{" "}
      <a href={data.barangaySource} target="_blank" rel="noreferrer">
        PSGC ↗
      </a>{" "}
      •{" "}
      <a
        href="https://creativecommons.org/licenses/by/4.0/"
        target="_blank"
        rel="noreferrer"
      >
        CC BY 4.0
      </a>{" "}
      • {t("Summary of PSA data", "Buod ng datos ng PSA")}
    </p>
  );
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to guide", "Pumunta sa gabay")}
      </a>
      <header className="mast">
        <div className="wrap bar">
          <div className="brand">
            <span className="logo">
              <Sun size={30} />
              <Waves size={37} />
            </span>
            Better<span>Tanauan</span>
          </div>
          <nav aria-label={t("Guide", "Gabay")}>
            <button onClick={() => show("services")}>{allServices}</button>
            <button onClick={() => show("barangays")}>{allPlaces}</button>
            <button onClick={() => show("local")}>
              {localTitle("local", t)}
            </button>
          </nav>
          <button
            className="language"
            onClick={() => language(lang === "en" ? "fil" : "en")}
          >
            <Globe2 size={17} />
            {LANGUAGES[lang === "en" ? "fil" : "en"].nativeName}
          </button>
        </div>
      </header>
      <main id="main">
        <div className="safetyStrip">
          <div className="wrap urgent">
            <EmergencyLine t={t} />
            <button className="crisis" onClick={() => show("help")}>
              <HandHeart size={21} />
              {t("Crisis assistance", "Tulong sa krisis")}
            </button>
          </div>
        </div>
        <section className={q.trim() ? "hero searching" : "hero"}>
          <Coast />
          <div className="wrap">
            <div className="location">
              <MapPin size={17} /> Tanauan, Leyte
            </div>
            <h1>{t("What do you need?", "Ano ang kailangan mo?")}</h1>
            <p>
              {t("Independent community guide", "Malayang gabay ng komunidad")}
            </p>
            <div className="search" role="search">
              <Search size={23} />
              <input
                type="search"
                ref={search}
                value={q}
                autoComplete="off"
                spellCheck={false}
                maxLength={90}
                aria-label={t(
                  "Search services, barangays, schools, parishes, chapels or festivals",
                  "Serbisyo, barangay, paaralan, parokya, kapilya o pista",
                )}
                placeholder={t(
                  "Try ayuda, Picas or water",
                  "Ayuda, Picas o tubig",
                )}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !("isComposing" in e && e.isComposing)
                  ) {
                    if (town) {
                      location.href = about;
                      return;
                    }
                    if (!q.trim()) {
                      show("services");
                      return;
                    }
                    if (
                      localMatches.length &&
                      !(places.length === 1 && !results.length)
                    ) {
                      if (localMatches.length === 1) show(localMatches[0]);
                      else document.getElementById("matches")?.focus();
                      return;
                    }
                    if (
                      related.some((r) => r.id === "water-help") &&
                      results.some((r) => r.id === "water") &&
                      !places.length
                    )
                      document.getElementById("matches")?.focus();
                    else if (related.length === 1 && !places.length)
                      show(related[0].id);
                    else if (
                      results.length === 1 &&
                      !places.length &&
                      !related.length
                    )
                      show(results[0].id);
                    else if (!results.length && places.length === 1)
                      show(places[0].code);
                    else if (!results.length && places.length) openMatches();
                    else document.getElementById("matches")?.focus();
                  }
                }}
                onInput={(e) => query(e.currentTarget.value)}
              />
              {q && (
                <button
                  aria-label={t("Clear search", "Burahin ang hinanap")}
                  onClick={() => {
                    query("");
                    search.current?.focus();
                  }}
                >
                  <X size={21} />
                </button>
              )}
            </div>
            {!q.trim() && (
              <div className="mobileLinks">
                <button
                  onClick={() => {
                    const title = document.getElementById("categories");
                    title?.focus({ preventScroll: true });
                    title?.scrollIntoView({ block: "start" });
                  }}
                >
                  <LayoutGrid size={16} />
                  {t("Categories", "Kategorya")}
                </button>
                <button onClick={() => show("barangays")}>
                  <MapPin size={16} />
                  {t("Barangays & schools", "Barangay at paaralan")}
                </button>
              </div>
            )}
          </div>
        </section>
        {!q.trim() && (
          <div className="localEntry">
            <div className="wrap">
              <LocalRow
                t={t}
                show={show}
                id="local"
                note={t(
                  "Parishes · Chapels · Schools · Festivals",
                  "Parokya · Kapilya · Paaralan · Pista",
                )}
              />
              {townLink}
            </div>
          </div>
        )}
        {!q.trim() && (
          <div className="wrap home9">
            <section className="start9">
              <div className="heading9">
                <h2>{t("In Tanauan now", "Ngayon sa Tanauan")}</h2>
                <button className="viewAll9" onClick={() => show("services")}>
                  <LayoutGrid size={18} />
                  {viewAll}
                </button>
              </div>
              <Highlights t={t} show={show} />
            </section>
            <section className="categories9">
              <h2 id="categories" tabIndex={-1}>
                {t("Browse by category", "Mga kategorya")}
              </h2>
              <div className="categoryList">
                {groups.slice(1).map(([key, label, list], i) => {
                  const Icon = groupIcons[i + 1];
                  return (
                    <button
                      key={key}
                      data-category={key}
                      onClick={() => openDirectory(key)}
                    >
                      <Icon size={21} />
                      <span>{label}</span>
                      <b>{list.length}</b>
                    </button>
                  );
                })}
              </div>
              <DirectoryBanner {...actions} />
            </section>
          </div>
        )}
        {q.trim() && (
          <div className="wrap columns results9" id="matches" tabIndex={-1}>
            <section>
              {town && townLink}
              {q.trim() && places.length > 0 && (
                <section className="quick">
                  <div className="rowtitle">
                    <MapPin size={22} />
                    <h2>{allPlaces}</h2>
                    <span role="status">
                      {places.length} / {data.barangays.length}
                    </span>
                  </div>
                  <div className="list">
                    {places.slice(0, 3).map((b) => (
                      <button
                        className="match"
                        key={b.code}
                        onClick={() => show(b.code)}
                      >
                        <b>
                          {b.name}
                          {schoolByCode.has(b.code) && (
                            <span className="schoolResult" lang="en">
                              {schoolByCode.get(b.code)?.name} · DepEd{" "}
                              {schoolByCode.get(b.code)?.id}
                            </span>
                          )}
                        </b>
                        <code>{b.code}</code>
                        <ChevronRight size={16} />
                      </button>
                    ))}
                  </div>
                  {places.length > 3 && (
                    <button className="inline" onClick={openMatches}>
                      {t("All matching barangays", "Lahat ng tugmang barangay")}{" "}
                      ({places.length})
                    </button>
                  )}
                </section>
              )}
              {!!localMatches.length && (
                <section className="quick">
                  <h2 role="status">
                    {localTitle("local", t)} · {localMatches.length}
                  </h2>
                  {localMatches.map((id) => (
                    <LocalRow
                      key={id}
                      t={t}
                      show={show}
                      id={id}
                      note={
                        id.startsWith("local/school/")
                          ? "DepEd " + id.split("/").at(-1)
                          : undefined
                      }
                    />
                  ))}
                </section>
              )}
              {related.length > 0 && (
                <section className="quick">
                  <h2 role="status">
                    {t("Services", "Mga serbisyo")} · {related.length}
                  </h2>
                  <Tasks
                    {...actions}
                    compact
                    subset={related.map((r) => r.id)}
                  />
                </section>
              )}
              {results.length ||
              (!town &&
                !places.length &&
                !related.length &&
                !localMatches.length) ? (
                <>
                  {" "}
                  {officeList}
                  {!results.length && (
                    <div className="empty">
                      <b role="status">
                        {t("No matching record yet", "Wala pang tugmang tala")}
                      </b>
                      {!places.length && <p>{noResults(q)}</p>}
                      <button className="inline" onClick={reset}>
                        {t("Reset search", "Ibalik ang listahan")}
                      </button>
                      <button className="inline" onClick={() => correct()}>
                        {t(
                          "Suggest a missing entry",
                          "Magmungkahi ng bagong tala",
                        )}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button className="inline" onClick={reset}>
                  {t("Reset search", "Ibalik ang listahan")}
                </button>
              )}
              <button className="inline" onClick={() => show("sources")}>
                {sources}
              </button>
            </section>
          </div>
        )}
        {!q.trim() && (
          <div className="wrap extra9">
            <button onClick={() => show("offices")}>
              <Landmark size={18} />
              {officeTitle}
            </button>
            <button onClick={() => show("local/assumption")}>{heritage}</button>
            <button onClick={() => correct()}>{suggest}</button>
          </div>
        )}
        {!q.trim() && (
          <div className="wrap residentIndexes">
            <a href={t("./barangays/", "./fil/barangays/")}>
              {t("Browse barangay pages", "Mga pahina ng barangay")} ›
            </a>
            <a href={t("./services/", "./fil/services/")}>
              {t("Browse service pages", "Mga pahina ng serbisyo")} ›
            </a>
          </div>
        )}
      </main>
      <footer>
        <div className="wrap">
          <Info size={18} />
          <div>
            {t(
              "Volunteer guide. Independent of the municipality and BetterGov. Confirm current details with each office.",
              "Gabay ng mga boluntaryo. Hiwalay sa munisipyo at BetterGov. Tiyakin sa opisina ang kasalukuyang detalye.",
            )}
            <br />
            {t(
              "English and Filipino versions may still change. Waray is unavailable.",
              "Paunang bersiyon pa lang ang Ingles at Filipino. Wala pang salin sa Waray.",
            )}
          </div>
          <button onClick={() => show("sources")}>
            {sources}
            <ChevronRight size={17} />
          </button>
        </div>
      </footer>
      <dialog
        data-view={view}
        ref={modal}
        className={
          feature
            ? "servicePage richPage"
            : inDirectory || isLocal
              ? "servicePage"
              : village
                ? "village"
                : undefined
        }
        onCancel={(e) => {
          e.preventDefault();
          show("");
        }}
        aria-labelledby="panelTitle"
      >
        <div className="panel">
          <button className="close" aria-label={close} onClick={() => show("")}>
            <X />
          </button>
          {(village ||
            referral ||
            row ||
            view === "history" ||
            view === "sources" ||
            view === "suggest" ||
            isLocal ||
            inDirectory ||
            view === "offices" ||
            view === "barangays") && (
            <button
              className="link3 toggle3"
              onClick={() => language(lang === "en" ? "fil" : "en")}
            >
              {lang === "en" ? "Filipino" : "English"}
            </button>
          )}
          {(inDirectory || isLocal || feature) && (
            <button
              className="homeLink"
              onClick={() => {
                if (isLocal || feature) query("");
                show("");
              }}
            >
              <House size={18} />
              {t("Home", "Simula")}
            </button>
          )}
          {trail.length > 1 && !inDirectory && (
            <button className="inline back" onClick={back}>
              {t("Back", "Bumalik")}
            </button>
          )}
          {isLocal && trail.length === 1 && view !== "local" && (
            <button
              className="inline localNav"
              onClick={() => show(localParent)}
            >
              {localTitle(localParent, t)}
            </button>
          )}
          <div className="label">
            <MapPin size={16} />
            Tanauan, Leyte
          </div>
          <h2 id="panelTitle" ref={heading} tabIndex={-1}>
            {isLocal
              ? localTitle(view, t)
              : view === "missing"
                ? t("Page not found", "Hindi makita ang pahina")
                : view === "history"
                  ? heritage
                  : referral
                    ? referral.topic[lang]
                    : view === "water"
                      ? service
                      : (row?.title ??
                        village?.name ??
                        (inDirectory
                          ? t("All services", "Lahat ng serbisyo")
                          : view === "offices"
                            ? officeTitle
                            : view === "suggest"
                              ? suggest
                              : view === "barangays"
                                ? allPlaces
                                : sources))}
          </h2>

          {view === "local/assumption" && (
            <AssumptionPage part={part} jump={jump} show={show} t={t} />
          )}
          {isLocal && !feature && (
            <LocalGuide
              key={view}
              id={view}
              t={t}
              show={show}
              chapel={{
                term: chapelTerm,
                change: changeChapel,
                side: chapelParish,
                choose: chooseParish,
              }}
              term={schoolTerm}
              setTerm={setSchoolTerm}
              filter={schoolFilter}
              setFilter={setSchoolFilter}
            />
          )}
          {view === "emergency" && <EmergencyLine t={t} />}
          {view === "missing" && (
            <button className="primary" onClick={() => show("barangays")}>
              {allPlaces}
            </button>
          )}
          {view === "history" && (
            <>
              <p>
                {t(
                  "The national historical registry records a 1949 marker in Tanauan, Leyte. Its inscription dates the church’s construction to 1704 and describes its enlargement between 1850 and 1860.",
                  "May tala sa pambansang rehistro ng pananda noong 1949 sa Tanauan, Leyte. Ayon dito, itinayo ang simbahan noong 1704 at pinalaki mula 1850 hanggang 1860.",
                )}
              </p>
              <p className="fine">
                {t("Historical record only", "Tala ng kasaysayan")} · {checked}
              </p>
              <Citation id="church" />
              <LocalRow
                id="local/assumption"
                t={t}
                show={show}
                note={t(
                  "Check parish announcements or request a baptismal certificate",
                  "Tingnan ang mga anunsiyo o humingi ng sertipiko ng binyag",
                )}
              />
            </>
          )}
          {view === "offices" && officeList}
          {inDirectory && (
            <div className="catalog">
              <label>
                {t("Search services", "Maghanap ng serbisyo")}
                <input
                  ref={listSearch}
                  type="search"
                  maxLength={90}
                  autoComplete="off"
                  value={term}
                  placeholder={t(
                    "Try water or hospital bill",
                    "Halimbawa, tubig o bayarin sa ospital",
                  )}
                  onInput={(e) => setTerm(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !("isComposing" in e && e.isComposing)
                    ) {
                      e.preventDefault();
                      if (tasks.length === 1) show(tasks[0]);
                      else
                        modal.current
                          ?.querySelector<HTMLElement>(".summary9")
                          ?.focus();
                    }
                  }}
                />
              </label>
              <div
                className="filters"
                role="group"
                aria-label={t("Service categories", "Mga kategorya")}
              >
                {groups.map(([key, label, list]) => (
                  <button
                    key={key}
                    data-group={key}
                    aria-pressed={category === key}
                    onClick={() => openDirectory(key)}
                  >
                    {key === "work"
                      ? t("Study & work", "Aral at trabaho")
                      : key === "bills"
                        ? t("Local services", "Lokal na serbisyo")
                        : label}{" "}
                    ({list.length})
                  </button>
                ))}
              </div>
              <div className="summary9" tabIndex={-1}>
                <b role="status">
                  {tasks.length} / {ids.length} {t("services", "serbisyo")}
                </b>
                {(term || category) && (
                  <button
                    className="reset9"
                    onClick={() => {
                      setTerm("");
                      if (category) openDirectory("");
                      else listSearch.current?.focus();
                    }}
                  >
                    {t("Reset filters", "I-reset ang mga filter")}
                  </button>
                )}
              </div>
              {tasks.length ? (
                <Tasks {...actions} compact subset={tasks} />
              ) : (
                <div className="empty">
                  <b>{t("No matching service", "Walang tugmang serbisyo")}</b>
                  <p>
                    {outsideLeyte(term)
                      ? wrongTown
                      : t(
                          "Try another word or reset your filters to see all services.",
                          "Subukan ang ibang salita o i-reset ang mga filter para makita ang lahat.",
                        )}
                  </p>
                </div>
              )}
              <p className="fine">
                {t(
                  "Guides explain steps. Referrals point to providers. No payments or applications here.",
                  "May mga hakbang sa gabay at mga tagapagbigay sa sanggunian. Walang pagbabayad o aplikasyon dito.",
                )}
              </p>
              <button className="inline" onClick={() => show("offices")}>
                {officeTitle}
              </button>
            </div>
          )}
          {referral && (
            <Referral
              {...actions}
              card={referral}
              previous={profileParts(trail.at(-2) || "")[0]}
              correct={correct}
            />
          )}
          {row && (
            <>
              <div className="fine">
                {row.id === "civil"
                  ? t(
                      "Registrar listed · Campaign historical",
                      "Nakalista ang opisina · Lumang kampanya",
                    )
                  : status(row.status)}{" "}
                · {checked}
              </div>
              {(row.id === "civil" || row.id === "jobs") && (
                <button
                  className="action link3"
                  onClick={() => show(row.id === "civil" ? "register" : "work")}
                >
                  {row.id === "civil"
                    ? t("Register a birth", "Iparehistro ang kapanganakan")
                    : t("Find jobs on PhilJobNet", "Maghanap sa PhilJobNet")}
                  <ChevronRight size={16} />
                </button>
              )}
              {row === birth ? (
                <>
                  <h3>{row.topic[lang]}</h3>
                  <p>{row.summary[lang]}</p>
                  <div>
                    <a
                      className="action"
                      target="_blank"
                      rel="noreferrer"
                      href={
                        row.evidence.find(
                          (e) => e.url === "https://appointment.psa.gov.ph/",
                        )?.url
                      }
                    >
                      {t("Book on the PSA website", "Magpa-appointment sa PSA")}{" "}
                      <ArrowUpRight size={16} />
                    </a>
                    <p className="fine">
                      {t(
                        "Opens an external PSA site. BetterTanauan does not book appointments or take payments.",
                        "Bubukas ang hiwalay na site ng PSA. Walang appointment o pagbabayad sa BetterTanauan.",
                      )}
                    </p>
                  </div>
                  <div className="notice">
                    <b>{t("Where to go", "Saan pupunta")}</b>
                    <p>{row.address}</p>
                    <p>
                      {t("Outlet phone", "Telepono ng outlet")} ·{" "}
                      <a href="tel:+63538882770">{row.contact}</a>
                    </p>
                    <p>{row.hours?.[lang]}</p>
                  </div>
                  <h3>{t("Before you travel", "Bago bumiyahe")}</h3>
                  <p>
                    <b>{t("Bring", "Dalhin")}</b> · {row.requirements?.[lang]}
                  </p>
                  <p className="note">
                    {t(
                      "Booking is free. Confirm the current copy fee with PSA before you travel.",
                      "Libre ang pagpapa-appointment. Tiyakin muna sa PSA ang kasalukuyang bayad para sa kopya bago bumiyahe.",
                    )}
                  </p>
                  <h3>{t("How to request a copy", "Paano kumuha ng kopya")}</h3>
                  <ol>
                    {row.steps?.map((s) => (
                      <li key={s.en}>{s[lang]}</li>
                    ))}
                  </ol>
                </>
              ) : (
                <>
                  {row === water && (
                    <>
                      <button
                        className="link3"
                        onClick={() => show("water-help")}
                      >
                        {t(
                          "Leak, outage or new connection?",
                          "Tagas, walang tubig o bagong koneksiyon?",
                        )}{" "}
                        <ChevronRight size={16} />
                      </button>
                      <ol>
                        {row.steps?.map((s) => (
                          <li key={s.en}>{s[lang]}</li>
                        ))}
                      </ol>
                    </>
                  )}
                  {row !== water && (
                    <>
                      <h3>{row.topic[lang]}</h3>
                      {row.steps ? (
                        <ol>
                          {(
                            row.steps as Array<{ en: string; fil: string }>
                          ).map((s) => (
                            <li key={s.en}>{s[lang]}</li>
                          ))}
                        </ol>
                      ) : (
                        <p>
                          {t(
                            "Local steps unconfirmed.",
                            "Hindi pa tiyak ang mga hakbang sa munisipyo.",
                          )}
                        </p>
                      )}
                    </>
                  )}
                  <div className="note">
                    <b>{t("Before you go", "Bago pumunta")}</b>
                    <p>{row.summary[lang]}</p>
                  </div>
                  <p>
                    {t(
                      "Local contact details, hours, fees, requirements and exact location are unconfirmed.",
                      "Hindi pa tiyak ang lokal na kontak, oras, bayarin, mga kailangan at eksaktong lugar.",
                    )}
                  </p>
                  {row.id === "civil" && (
                    <button className="inline" onClick={() => show("birth")}>
                      {birth.topic[lang]}
                      <ChevronRight size={16} />
                    </button>
                  )}
                </>
              )}
              <h3>{t("Public sources", "Mga sanggunian")}</h3>
              {row === birth && (
                <p className="fine">
                  {t(
                    "Outlet directory · address and phone. Regional advisory · hours. Charter · counter procedure. PSA advisory · booking.",
                    "Direktoryo · address at telepono. Abiso ng rehiyon · oras. Charter · proseso sa counter. Abiso ng PSA · appointment.",
                  )}
                </p>
              )}
              {citations(row)}
              {row === birth && (
                <p className="fine">
                  PSA ·{" "}
                  <a
                    href="https://creativecommons.org/licenses/by/4.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    CC BY 4.0
                  </a>{" "}
                  ·{" "}
                  {t(
                    "Summary and Filipino translation",
                    "Buod at salin sa Filipino",
                  )}
                </p>
              )}
              <p className="fine">
                {t("Volunteer review", "Pagsusuri ng boluntaryo")} ·{" "}
                {(row.volunteerReview as null | { date: string })?.date ??
                  t("Pending", "Naghihintay")}
                <br />
                {t(
                  "Separate office confirmation",
                  "Hiwalay na kumpirmasyon ng opisina",
                )}{" "}
                ·{" "}
                {(row.officialConfirmation as null | { date: string })?.date ??
                  t("None recorded", "Wala pang tala")}
              </p>
              <button className="inline" onClick={() => correct(row.id)}>
                {suggest} <ArrowRight size={17} />
              </button>
            </>
          )}
          {view === "barangays" && (
            <>
              <p className="fine">
                {data.barangays.length} {t("barangays as of", "barangay noong")}{" "}
                {formatDate(data.barangaysAsOf, lang === "fil")} · {checked}
              </p>
              <label>
                {t(
                  "Barangay, PSGC, school name or ID",
                  "Barangay, PSGC, pangalan o ID ng paaralan",
                )}
                <input
                  type="search"
                  autoComplete="off"
                  value={subquery}
                  maxLength={90}
                  onInput={(e) => filter(e.currentTarget.value)}
                />
              </label>
              <div className="count">
                <span role="status">
                  {villageResults.length} / {data.barangays.length}
                </span>
                {subquery && (
                  <button
                    className="inline"
                    onClick={() => {
                      filter("");
                      modal.current?.querySelector("input")?.focus();
                    }}
                  >
                    {t("Clear", "Burahin")}
                  </button>
                )}
              </div>
              {!villageResults.length && <p>{noResults(subquery)}</p>}
              {!subquery && (
                <button
                  className="link3"
                  onClick={() => {
                    filter(lang === "fil" ? "paaralan" : "schools");
                    modal.current?.querySelector("input")?.focus();
                  }}
                >
                  {t(
                    "Browse 26 school references",
                    "Tingnan ang 26 na tala ng paaralan",
                  )}
                </button>
              )}
              <p className="fine">
                {t(
                  "School records are partial. A missing entry does not mean there is no school.",
                  "Hindi pa kumpleto ang tala. Maaaring may paaralan kahit walang nakalistang pangalan.",
                )}
              </p>
              {!outsideLeyte(subquery) && (
                <LocalRow
                  id="local/schools"
                  t={t}
                  show={show}
                  note={t(
                    "Browse all 48 listed schools, including those without a barangay match",
                    "Tingnan ang 48 paaralan, kasama ang wala pang katugmang barangay",
                  )}
                />
              )}
              <ul className="places">
                {villageResults.map((b) => (
                  <li key={b.code}>
                    <button className="match" onClick={() => show(b.code)}>
                      <b>
                        {b.name}
                        {schoolByCode.has(b.code) && (
                          <span className="schoolResult" lang="en">
                            {schoolByCode.get(b.code)?.name} · DepEd{" "}
                            {schoolByCode.get(b.code)?.id}
                          </span>
                        )}
                      </b>
                      <code>{b.code}</code>
                      <ChevronRight size={16} />
                    </button>
                  </li>
                ))}
              </ul>
              {attribution}
            </>
          )}
          {village && (
            <Profile
              part={part}
              jump={jump}
              b={village}
              {...actions}
              correct={correct}
            />
          )}
          {view === "sources" && (
            <>
              <p>
                {t(
                  "Municipality of Tanauan, Leyte • Eastern Visayas",
                  "Bayan ng Tanauan, Leyte • Silangang Visayas",
                )}{" "}
                · PSGC {data.psgc} · {checked}
              </p>
              <h3>
                {t("Barangays and referrals", "Mga barangay at sanggunian")}
              </h3>
              <p>
                {t(
                  "54 barangays • 60,212 residents in the 2024 census. Past polling places appear as written in the original records.",
                  "54 na barangay • 60,212 residente sa senso noong 2024. Sinunod ang orihinal na baybay ng mga dating lugar ng botohan.",
                )}
              </p>
              <LocalRow
                id="local"
                t={t}
                show={show}
                note={t(
                  "See sources on each parish, school and festival page.",
                  "Makikita ang mga sanggunian sa pahina ng bawat parokya, paaralan at pista.",
                )}
              />
              {Object.keys(community.sources).map((k) => (
                <div key={k}>
                  <Citation id={k} page={k === "venues" ? 63 : undefined} />
                </div>
              ))}
              {data.records.map((r) => (
                <section key={r.id}>
                  <h3 lang="en">{r.title}</h3>
                  <p className="fine">{status(r.status)}</p>
                  {citations(r)}
                </section>
              ))}
              {attribution}
              <p>
                {t(
                  "The website ordinance doesn’t confirm whether the municipality has a current Citizen’s Charter or an online service portal.",
                  "Hindi matiyak sa ordinansa tungkol sa website kung may kasalukuyang Citizen’s Charter o online na serbisyo ang munisipyo.",
                )}
              </p>
              <a
                href="https://carloloreto.com.ph/wp-content/uploads/2025/02/MINUTES-FEB.-11-2025.pdf#page=7"
                target="_blank"
                rel="noreferrer"
              >
                {t(
                  "Provincial minutes, p. 7 (PDF)",
                  "Katitikan ng lalawigan, p. 7 (PDF)",
                )}{" "}
                ↗
              </a>
              <h3>{t("Review and export", "Pagsusuri at pag-export")}</h3>
              <p>
                {t(
                  "Downloads include only published records checked by volunteers. Office confirmation is listed separately. Drafts are excluded.",
                  "Ang mada-download lang ay mga nailathalang tala na sinuri ng boluntaryo. Hiwalay ang kumpirmasyon ng opisina. Hindi kasama ang mga burador.",
                )}
              </p>
              <button
                className="primary"
                onClick={() => save("bettertanauan-reviewed.json", payload)}
              >
                <Download size={17} />
                {t("Export reviewed records", "I-export ang nasuring tala")} (
                {payload.records.length})
              </button>
            </>
          )}
          {(isLocal || village || row || referral || view === "history") && (
            <Tools key={active} id={active} t={t} />
          )}
          {view === "suggest" && (
            <Contribution t={t as Translate} entry={kind} dirty={markDirty} />
          )}
        </div>
      </dialog>
    </>
  );
}
