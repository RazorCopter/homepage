import { MdDarkMode, MdImage, MdLightMode, MdPalette, MdTune, MdVpnKey } from "react-icons/md";

const COLOR_PALETTES = [
  { name: "slate", hex: "#64748b" },
  { name: "gray", hex: "#6b7280" },
  { name: "zinc", hex: "#71717a" },
  { name: "neutral", hex: "#737373" },
  { name: "stone", hex: "#78716c" },
  { name: "red", hex: "#ef4444" },
  { name: "orange", hex: "#f97316" },
  { name: "amber", hex: "#f59e0b" },
  { name: "yellow", hex: "#eab308" },
  { name: "lime", hex: "#84cc16" },
  { name: "green", hex: "#22c55e" },
  { name: "emerald", hex: "#10b981" },
  { name: "teal", hex: "#14b8a6" },
  { name: "cyan", hex: "#06b6d4" },
  { name: "sky", hex: "#0ea5e9" },
  { name: "blue", hex: "#3b82f6" },
  { name: "indigo", hex: "#6366f1" },
  { name: "violet", hex: "#8b5cf6" },
  { name: "purple", hex: "#a855f7" },
  { name: "fuchsia", hex: "#d946ef" },
  { name: "pink", hex: "#ec4899" },
  { name: "rose", hex: "#f43f5e" },
];

const HEADER_STYLES = [
  { value: "underlined", label: "Underlined" },
  { value: "boxed", label: "Boxed" },
  { value: "clean", label: "Clean" },
  { value: "boxedWidgets", label: "Boxed Widgets" },
];

const BLUR_OPTIONS = ["", "sm", "md", "lg", "xl", "2xl", "3xl"];

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div>
        <div className="text-sm font-medium text-slate-100">{label}</div>
        {description && <div className="text-xs text-slate-400">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
          checked ? "bg-indigo-500" : "bg-slate-700"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function SectionCard({ icon: Icon, title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-sm p-5 space-y-4">
      <div className="flex items-center gap-3 pb-3 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function SettingsEditor({ data, onChange }) {
  const settings = data && typeof data === "object" && !Array.isArray(data) ? data : {};

  const updateField = (key, value) => {
    const next = { ...settings };
    if (value === "" || value === undefined) {
      delete next[key];
    } else {
      next[key] = value;
    }
    onChange(next);
  };

  const bgObj =
    typeof settings.background === "string"
      ? { image: settings.background }
      : settings.background && typeof settings.background === "object"
        ? settings.background
        : {};

  const updateBackground = (key, value) => {
    const nextBg = { ...bgObj };
    if (value === "" || value === undefined) {
      delete nextBg[key];
    } else {
      nextBg[key] = value;
    }
    if (Object.keys(nextBg).length === 0) {
      updateField("background", undefined);
    } else {
      updateField("background", nextBg);
    }
  };

  const providers = settings.providers && typeof settings.providers === "object" ? settings.providers : {};
  const updateProvider = (key, value) => {
    const next = { ...providers };
    if (!value) {
      delete next[key];
    } else {
      next[key] = value;
    }
    updateField("providers", Object.keys(next).length ? next : undefined);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* General */}
      <SectionCard icon={MdTune} title="Generale" subtitle="Titolo, comportamento link e lingua">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Titolo Dashboard</label>
            <input
              type="text"
              placeholder="Homepage"
              value={settings.title ?? ""}
              onChange={(e) => updateField("title", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Lingua</label>
              <input
                type="text"
                placeholder="it / en"
                value={settings.language ?? ""}
                onChange={(e) => updateField("language", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Apertura Link</label>
              <select
                value={settings.target ?? "_blank"}
                onChange={(e) => updateField("target", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="_blank">Nuova scheda (_blank)</option>
                <option value="_self">Stessa scheda (_self)</option>
                <option value="_top">Finestra principale (_top)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Stile Header</label>
              <select
                value={settings.headerStyle ?? "underlined"}
                onChange={(e) => updateField("headerStyle", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {HEADER_STYLES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Stile Stato</label>
              <select
                value={settings.statusStyle ?? ""}
                onChange={(e) => updateField("statusStyle", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Default</option>
                <option value="dot">Dot (pallino)</option>
                <option value="basic">Basic</option>
              </select>
            </div>
          </div>

          <div className="pt-2 divide-y divide-white/5">
            <Toggle
              label="Mostra statistiche Docker"
              description="Visualizza CPU/RAM sui servizi Docker"
              checked={settings.showStats}
              onChange={(v) => updateField("showStats", v)}
            />
            <Toggle
              label="Nascondi versione"
              description="Rimuove il numero di versione nel footer"
              checked={settings.hideVersion}
              onChange={(v) => updateField("hideVersion", v)}
            />
            <Toggle
              label="Disabilita controllo aggiornamenti"
              checked={settings.disableUpdateCheck}
              onChange={(v) => updateField("disableUpdateCheck", v)}
            />
          </div>
        </div>
      </SectionCard>

      {/* Theme & Palette */}
      <SectionCard icon={MdPalette} title="Tema e Colori" subtitle="Aspetto visivo e palette cromatica">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Modalità Tema</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: "", label: "Auto", icon: MdPalette },
                { val: "dark", label: "Dark", icon: MdDarkMode },
                { val: "light", label: "Light", icon: MdLightMode },
              ].map(({ val, label, icon: ModeIcon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => updateField("theme", val)}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium border transition ${
                    (settings.theme ?? "") === val
                      ? "bg-indigo-500/20 border-indigo-400 text-indigo-200"
                      : "bg-slate-950/60 border-white/10 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <ModeIcon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-300">Colore Tema</label>
              <span className="text-xs text-indigo-400 font-mono">{settings.color || "slate (default)"}</span>
            </div>
            <div className="grid grid-cols-11 gap-2">
              {COLOR_PALETTES.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  onClick={() => updateField("color", c.name)}
                  style={{ backgroundColor: c.hex }}
                  className={`w-7 h-7 rounded-full transition transform hover:scale-110 ${
                    settings.color === c.name ? "ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110" : ""
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Sfocatura Card (cardBlur)</label>
            <select
              value={settings.cardBlur ?? ""}
              onChange={(e) => updateField("cardBlur", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {BLUR_OPTIONS.map((b) => (
                <option key={b || "none"} value={b}>
                  {b ? b.toUpperCase() : "Nessuna"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SectionCard>

      {/* Background */}
      <SectionCard icon={MdImage} title="Sfondo" subtitle="Immagine di sfondo, blur e opacità">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">URL Immagine di sfondo</label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={bgObj.image ?? ""}
              onChange={(e) => updateBackground("image", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Blur sfondo</label>
              <select
                value={bgObj.blur ?? ""}
                onChange={(e) => updateBackground("blur", e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {BLUR_OPTIONS.map((b) => (
                  <option key={b || "none"} value={b}>
                    {b ? b.toUpperCase() : "Nessuno"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Opacità ({bgObj.opacity ?? 100}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={bgObj.opacity ?? 100}
                onChange={(e) => updateBackground("opacity", Number(e.target.value))}
                className="w-full accent-indigo-500 mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Saturazione ({bgObj.saturate ?? 100}%)
              </label>
              <input
                type="range"
                min="0"
                max="200"
                step="10"
                value={bgObj.saturate ?? 100}
                onChange={(e) => updateBackground("saturate", Number(e.target.value))}
                className="w-full accent-indigo-500 mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Luminosità ({bgObj.brightness ?? 100}%)
              </label>
              <input
                type="range"
                min="0"
                max="200"
                step="10"
                value={bgObj.brightness ?? 100}
                onChange={(e) => updateBackground("brightness", Number(e.target.value))}
                className="w-full accent-indigo-500 mt-1"
              />
            </div>
          </div>
        </div>
      </SectionCard>

      {/* API Providers */}
      <SectionCard icon={MdVpnKey} title="API Providers" subtitle="Chiavi API per meteo e servizi esterni">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">OpenWeatherMap API Key</label>
            <input
              type="text"
              placeholder="Inserisci chiave OpenWeatherMap"
              value={providers.openweathermap ?? ""}
              onChange={(e) => updateProvider("openweathermap", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">WeatherAPI Key</label>
            <input
              type="text"
              placeholder="Inserisci chiave WeatherAPI"
              value={providers.weatherapi ?? ""}
              onChange={(e) => updateProvider("weatherapi", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Favicon URL</label>
            <input
              type="text"
              placeholder="https://..."
              value={settings.favicon ?? ""}
              onChange={(e) => updateField("favicon", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
