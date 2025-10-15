import { useMemo, useState } from "react";

import { NavigationSidebar } from "../../components/NavigationSidebar";
import {
  communityVoices,
  exploreTabs,
  exploreTimelines,
  exploreVoiceProfiles,
  livePanels,
} from "./Explore.data";

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

const tabButtonClass = (isActive) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/40"
      : "bg-slate-900/50 text-slate-300 hover:bg-slate-800/80 hover:text-white"
  }`;

export default function ExplorePage({
  activeSection,
  onNavigateSection,
  onLogout,
  onRequestAddNews,
}) {
  const [activeTab, setActiveTab] = useState("para-ti");
  const [searchValue, setSearchValue] = useState("");

  const activeTimeline = useMemo(
    () => exploreTimelines[activeTab] ?? exploreTimelines["para-ti"],
    [activeTab]
  );

  const timelineEntries = activeTimeline.entries ?? [];

  const handleNavigate = (label) => {
    if (label === "Inicio" || label === "Explorar") {
      onNavigateSection?.(label);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 lg:flex-row">
        <div className="lg:w-80">
          <div className="sticky top-8 hidden lg:block">
            <NavigationSidebar
              activeSection={activeSection}
              onNavigate={handleNavigate}
              onAddNews={onRequestAddNews}
              onLogout={onLogout}
            />
          </div>
        </div>

        <main className="flex-1 space-y-8">
          <header className="flex flex-col gap-4 rounded-3xl border border-slate-800/60 bg-slate-900/50 p-6 shadow-brand-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">Descubre lo que ocurre ahora</p>
                <h1 className="text-3xl font-bold text-white">Explorar</h1>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onRequestAddNews}
              >
                Publicar noticia
              </button>
            </div>
            <label className="flex items-center gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/60 px-4 py-2 text-sm text-slate-300">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Buscar noticias, autores o etiquetas"
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                aria-label="Buscar en explorar"
              />
            </label>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Secciones de exploración">
              {exploreTabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={tabButtonClass(isActive)}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </header>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <section className="space-y-6" aria-label="Temas destacados">
              {timelineEntries.map((trend) => {
                const voiceProfiles = (trend.voices ?? [])
                  .map((id) => exploreVoiceProfiles[id])
                  .filter(Boolean);
                const voiceNames = voiceProfiles.map((profile) => profile.name);

                return (
                  <article
                    key={trend.id}
                    className="flex flex-col gap-4 rounded-3xl border border-slate-800/60 bg-slate-900/40 p-6 shadow-brand-card"
                  >
                    <header className="flex flex-col gap-2">
                      <span className="text-xs uppercase tracking-wide text-slate-500">
                        #{trend.id}
                      </span>
                      <h2 className="text-xl font-semibold text-white">{trend.topic}</h2>
                      <p className="text-sm text-slate-300">{trend.description}</p>
                    </header>

                    {(voiceProfiles.length > 0 || trend.activity) && (
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        {voiceProfiles.length > 0 ? (
                          <div
                            className="flex items-center -space-x-3"
                            role="group"
                            aria-label={`Perfiles que difunden ${trend.topic}: ${voiceNames.join(", ")}`}
                          >
                            {voiceProfiles.map((profile, index) => (
                              <span
                                key={`${trend.id}-${profile.name}-${index}`}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-950 text-sm font-semibold text-white"
                                style={{ backgroundImage: profile.accent }}
                                title={`${profile.name} · ${profile.role}`}
                              >
                                {getInitials(profile.name)}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        {trend.activity ? (
                          <span className="inline-flex items-center gap-2 rounded-full bg-slate-900/60 px-3 py-1 text-sm text-slate-300">
                            <i className="fa-solid fa-signal" aria-hidden="true"></i>
                            {trend.activity}
                          </span>
                        ) : null}
                      </div>
                    )}

                    {trend.media ? (
                      <figure className="overflow-hidden rounded-3xl border border-slate-800/60">
                        <img
                          src={trend.media}
                          alt={trend.mediaAlt ?? ""}
                          loading="lazy"
                          className="h-auto w-full object-cover"
                        />
                      </figure>
                    ) : null}
                  </article>
                );
              })}
            </section>

            <aside className="space-y-6" aria-label="Comunidad">
              <section className="rounded-3xl border border-slate-800/60 bg-slate-900/40 p-6 shadow-brand-card">
                <header className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-white">Voces en directo</h2>
                  <button type="button" className="btn btn-sm btn-outline-light">
                    Ver agenda
                  </button>
                </header>
                <ul className="space-y-4">
                  {livePanels.map((panel) => (
                    <li key={panel.id} className="flex flex-col gap-1 text-sm text-slate-300">
                      <span className="text-xs uppercase tracking-wide text-slate-500">
                        {panel.time}
                      </span>
                      <span className="font-semibold text-white">{panel.title}</span>
                      <span>{panel.host}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-3xl border border-slate-800/60 bg-slate-900/40 p-6 shadow-brand-card">
                <header className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-white">Comunidad destacada</h2>
                  <button type="button" className="btn btn-sm btn-outline-light">
                    Seguir
                  </button>
                </header>
                <ul className="space-y-4">
                  {communityVoices.map((voice) => (
                    <li key={voice.id} className="flex items-center gap-3">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary/20 text-sm font-semibold uppercase text-brand-primary">
                        {getInitials(voice.name)}
                      </span>
                      <div className="flex-1">
                        <p className="m-0 text-sm font-semibold text-white">{voice.name}</p>
                        <p className="m-0 text-xs text-slate-400">{voice.role}</p>
                      </div>
                      <button type="button" className="btn btn-sm btn-outline-light">
                        Añadir
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
