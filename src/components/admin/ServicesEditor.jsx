import { useState } from "react";
import { MdAdd, MdArrowDownward, MdArrowUpward, MdDelete, MdDns, MdEdit, MdFolder, MdLink } from "react-icons/md";

function parseGroups(data) {
  if (!Array.isArray(data)) return [];
  return data.map((groupObj) => {
    const [groupName, items] = Object.entries(groupObj || {})[0] || ["Gruppo", []];
    const services = Array.isArray(items)
      ? items.map((svcObj) => {
          const [name, config] = Object.entries(svcObj || {})[0] || ["Servizio", {}];
          return { name, config: config && typeof config === "object" ? config : {} };
        })
      : [];
    return { name: groupName, services };
  });
}

function serializeGroups(groups) {
  return groups.map((g) => ({
    [g.name]: g.services.map((s) => ({
      [s.name]: s.config,
    })),
  }));
}

export default function ServicesEditor({ data, onChange }) {
  const groups = parseGroups(data);
  const [newGroupName, setNewGroupName] = useState("");
  const [editing, setEditing] = useState(null); // { groupIdx, svcIdx, name, href, description, icon, ping, siteMonitor }

  const commit = (nextGroups) => onChange(serializeGroups(nextGroups));

  const addGroup = () => {
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    commit([...groups, { name: trimmed, services: [] }]);
    setNewGroupName("");
  };

  const removeGroup = (gIdx) => {
    commit(groups.filter((_, i) => i !== gIdx));
  };

  const moveGroup = (gIdx, dir) => {
    const target = gIdx + dir;
    if (target < 0 || target >= groups.length) return;
    const next = [...groups];
    [next[gIdx], next[target]] = [next[target], next[gIdx]];
    commit(next);
  };

  const openNewService = (groupIdx) => {
    setEditing({
      groupIdx,
      svcIdx: -1,
      name: "",
      href: "https://",
      description: "",
      icon: "",
      ping: "",
      siteMonitor: "",
    });
  };

  const openEditService = (groupIdx, svcIdx) => {
    const svc = groups[groupIdx].services[svcIdx];
    setEditing({
      groupIdx,
      svcIdx,
      name: svc.name,
      href: svc.config.href || "",
      description: svc.config.description || "",
      icon: svc.config.icon || "",
      ping: svc.config.ping || "",
      siteMonitor: svc.config.siteMonitor || "",
    });
  };

  const saveService = () => {
    if (!editing || !editing.name.trim()) return;
    const next = groups.map((g, gi) => {
      if (gi !== editing.groupIdx) return g;
      const existingConfig = editing.svcIdx >= 0 ? { ...g.services[editing.svcIdx].config } : {};
      const updatedConfig = { ...existingConfig };

      const fields = ["href", "description", "icon", "ping", "siteMonitor"];
      for (const f of fields) {
        if (editing[f]?.trim()) {
          updatedConfig[f] = editing[f].trim();
        } else {
          delete updatedConfig[f];
        }
      }

      const svcEntry = { name: editing.name.trim(), config: updatedConfig };
      const nextServices =
        editing.svcIdx >= 0
          ? g.services.map((s, si) => (si === editing.svcIdx ? svcEntry : s))
          : [...g.services, svcEntry];
      return { ...g, services: nextServices };
    });
    commit(next);
    setEditing(null);
  };

  const removeService = (gIdx, sIdx) => {
    const next = groups.map((g, gi) =>
      gi === gIdx ? { ...g, services: g.services.filter((_, si) => si !== sIdx) } : g,
    );
    commit(next);
  };

  return (
    <div className="space-y-6">
      {/* Add Group Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-white/10 bg-slate-900/70">
        <MdFolder className="w-5 h-5 text-indigo-400" />
        <input
          type="text"
          placeholder="Nuovo gruppo di servizi (es. Media, Home Lab, Network)..."
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addGroup()}
          className="flex-1 min-w-[220px] px-3 py-2 text-sm rounded-xl bg-slate-950/80 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={addGroup}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition"
        >
          <MdAdd className="w-4 h-4" />
          Aggiungi Gruppo
        </button>
      </div>

      {/* Groups */}
      {groups.length === 0 ? (
        <div className="text-center py-12 rounded-2xl border border-dashed border-white/15 text-slate-400 text-sm">
          Nessun gruppo di servizi configurato. Crea il tuo primo gruppo qui sopra.
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((group, gIdx) => (
            <div key={`${group.name}-${gIdx}`} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                    <MdDns className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-white">{group.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-slate-400">
                    {group.services.length} {group.services.length === 1 ? "servizio" : "servizi"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openNewService(gIdx)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 transition"
                  >
                    <MdAdd className="w-4 h-4" />
                    Servizio
                  </button>
                  <button
                    type="button"
                    onClick={() => moveGroup(gIdx, -1)}
                    disabled={gIdx === 0}
                    title="Sposta su"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30"
                  >
                    <MdArrowUpward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveGroup(gIdx, 1)}
                    disabled={gIdx === groups.length - 1}
                    title="Sposta giù"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30"
                  >
                    <MdArrowDownward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeGroup(gIdx)}
                    title="Elimina gruppo"
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                  >
                    <MdDelete className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.services.map((svc, sIdx) => (
                  <div
                    key={`${svc.name}-${sIdx}`}
                    className="group relative rounded-xl border border-white/10 bg-slate-950/60 p-3.5 hover:border-indigo-500/40 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{svc.name}</div>
                        {svc.config.description && (
                          <div className="text-xs text-slate-400 truncate mt-0.5">{svc.config.description}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditService(gIdx, sIdx)}
                          title="Modifica"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15"
                        >
                          <MdEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeService(gIdx, sIdx)}
                          title="Elimina"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15"
                        >
                          <MdDelete className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {svc.config.href && (
                      <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-indigo-400 truncate">
                        <MdLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{svc.config.href}</span>
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {svc.config.icon && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 font-mono">
                          icon: {svc.config.icon}
                        </span>
                      )}
                      {svc.config.widget && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono">
                          widget: {svc.config.widget.type || "custom"}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Service Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-semibold text-white">
              {editing.svcIdx >= 0 ? "Modifica Servizio" : "Nuovo Servizio"}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome Servizio *</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="es. Plex, Portainer, Sonarr"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">URL (href)</label>
                <input
                  type="text"
                  value={editing.href}
                  onChange={(e) => setEditing({ ...editing, href: e.target.value })}
                  placeholder="http://192.168.1.10:8080"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Descrizione</label>
                <input
                  type="text"
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Breve descrizione del servizio"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Icona</label>
                  <input
                    type="text"
                    value={editing.icon}
                    onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                    placeholder="es. plex.png o mdi-server"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Ping / Healthcheck</label>
                  <input
                    type="text"
                    value={editing.ping}
                    onChange={(e) => setEditing({ ...editing, ping: e.target.value })}
                    placeholder="http://192.168.1.10"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Site Monitor URL</label>
                <input
                  type="text"
                  value={editing.siteMonitor}
                  onChange={(e) => setEditing({ ...editing, siteMonitor: e.target.value })}
                  placeholder="https://service.example.com"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 transition"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={saveService}
                className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition"
              >
                Conferma
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
