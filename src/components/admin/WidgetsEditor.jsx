import { MdAccessTime, MdAdd, MdCloud, MdDelete, MdMemory, MdSearch, MdWavingHand, MdWidgets } from "react-icons/md";

const WIDGET_PRESETS = [
  {
    type: "resources",
    label: "Risorse Sistema",
    description: "CPU, RAM e Disco",
    icon: MdMemory,
    defaults: { cpu: true, memory: true, disk: "/", cputemp: false, uptime: true },
  },
  {
    type: "search",
    label: "Barra di Ricerca",
    description: "DuckDuckGo, Google, Bing...",
    icon: MdSearch,
    defaults: { provider: "duckduckgo", target: "_blank", focus: false },
  },
  {
    type: "datetime",
    label: "Data e Ora",
    description: "Orologio e data formattata",
    icon: MdAccessTime,
    defaults: { text_size: "xl", format: { dateStyle: "short", timeStyle: "short" } },
  },
  {
    type: "greeting",
    label: "Saluto",
    description: "Messaggio di benvenuto",
    icon: MdWavingHand,
    defaults: { text_size: "xl", text: "Benvenuto nella Dashboard" },
  },
  {
    type: "openmeteo",
    label: "Meteo (Open-Meteo)",
    description: "Meteo senza API key",
    icon: MdCloud,
    defaults: { label: "Casa", latitude: 41.9028, longitude: 12.4964, units: "metric", cache: 5 },
  },
];

function getPresetMeta(type) {
  return (
    WIDGET_PRESETS.find((p) => p.type === type) || {
      type,
      label: type,
      description: "Widget personalizzato",
      icon: MdWidgets,
    }
  );
}

export default function WidgetsEditor({ data, onChange }) {
  const list = Array.isArray(data) ? data : [];

  const addPreset = (preset) => {
    onChange([...list, { [preset.type]: { ...preset.defaults } }]);
  };

  const removeWidget = (idx) => {
    onChange(list.filter((_, i) => i !== idx));
  };

  const updateWidgetConfig = (idx, type, newConfig) => {
    const next = list.map((item, i) => (i === idx ? { [type]: newConfig } : item));
    onChange(next);
  };

  return (
    <div className="space-y-6">
      {/* Quick Add Presets */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Aggiungi Widget Rapido</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {WIDGET_PRESETS.map((preset) => {
            const Icon = preset.icon;
            return (
              <button
                key={preset.type}
                type="button"
                onClick={() => addPreset(preset)}
                className="flex flex-col items-start gap-1.5 p-3 rounded-xl border border-white/10 bg-slate-950/60 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition text-left"
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className="w-5 h-5 text-indigo-400" />
                  <MdAdd className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-xs font-semibold text-white">{preset.label}</div>
                <div className="text-[11px] text-slate-400">{preset.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Widgets */}
      {list.length === 0 ? (
        <div className="text-center py-12 rounded-2xl border border-dashed border-white/15 text-slate-400 text-sm">
          Nessun widget attivo. Seleziona un preset qui sopra per aggiungerlo.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {list.map((widgetObj, idx) => {
            const [type, config = {}] = Object.entries(widgetObj || {})[0] || ["widget", {}];
            const meta = getPresetMeta(type);
            const Icon = meta.icon;
            const cfg = config && typeof config === "object" ? config : {};

            return (
              <div
                key={`${type}-${idx}`}
                className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{meta.label}</div>
                      <div className="text-[11px] font-mono text-slate-400">{type}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeWidget(idx)}
                    title="Rimuovi widget"
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                  >
                    <MdDelete className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {Object.entries(cfg).map(([key, val]) => {
                    if (typeof val === "boolean") {
                      return (
                        <label key={key} className="flex items-center justify-between text-xs text-slate-300 py-1">
                          <span className="font-mono">{key}</span>
                          <input
                            type="checkbox"
                            checked={val}
                            onChange={(e) => updateWidgetConfig(idx, type, { ...cfg, [key]: e.target.checked })}
                            className="h-4 w-4 rounded accent-indigo-500"
                          />
                        </label>
                      );
                    }
                    if (typeof val === "number") {
                      return (
                        <div key={key} className="flex items-center justify-between gap-3">
                          <label className="text-xs font-mono text-slate-300 w-28 truncate">{key}</label>
                          <input
                            type="number"
                            step="any"
                            value={val}
                            onChange={(e) =>
                              updateWidgetConfig(idx, type, {
                                ...cfg,
                                [key]: e.target.value === "" ? 0 : Number(e.target.value),
                              })
                            }
                            className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      );
                    }
                    if (typeof val === "string") {
                      return (
                        <div key={key} className="flex items-center justify-between gap-3">
                          <label className="text-xs font-mono text-slate-300 w-28 truncate">{key}</label>
                          {type === "search" && key === "provider" ? (
                            <select
                              value={val}
                              onChange={(e) => updateWidgetConfig(idx, type, { ...cfg, [key]: e.target.value })}
                              className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="duckduckgo">DuckDuckGo</option>
                              <option value="google">Google</option>
                              <option value="bing">Bing</option>
                              <option value="brave">Brave</option>
                              <option value="baidu">Baidu</option>
                              <option value="custom">Custom</option>
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => updateWidgetConfig(idx, type, { ...cfg, [key]: e.target.value })}
                              className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          )}
                        </div>
                      );
                    }
                    return (
                      <div key={key} className="text-[11px] text-slate-400 font-mono bg-slate-950/60 px-2.5 py-1.5 rounded-lg">
                        {key}: {JSON.stringify(val)}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
