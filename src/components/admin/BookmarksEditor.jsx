import { useState } from "react";
import { MdAdd, MdBookmark, MdDelete, MdEdit, MdFolder, MdLink } from "react-icons/md";

function parseBookmarkGroups(data) {
  if (!Array.isArray(data)) return [];
  return data.map((groupObj) => {
    const [groupName, items] = Object.entries(groupObj || {})[0] || ["Segnalibri", []];
    const bookmarks = Array.isArray(items)
      ? items.map((bmObj) => {
          const [name, details] = Object.entries(bmObj || {})[0] || ["Link", [{}]];
          const config = Array.isArray(details) ? details[0] || {} : details || {};
          return { name, config };
        })
      : [];
    return { name: groupName, bookmarks };
  });
}

function serializeBookmarkGroups(groups) {
  return groups.map((g) => ({
    [g.name]: g.bookmarks.map((b) => ({
      [b.name]: [b.config],
    })),
  }));
}

export default function BookmarksEditor({ data, onChange }) {
  const groups = parseBookmarkGroups(data);
  const [newGroupName, setNewGroupName] = useState("");
  const [editing, setEditing] = useState(null); // { groupIdx, bmIdx, name, href, abbr, icon, description }

  const commit = (nextGroups) => onChange(serializeBookmarkGroups(nextGroups));

  const addGroup = () => {
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    commit([...groups, { name: trimmed, bookmarks: [] }]);
    setNewGroupName("");
  };

  const removeGroup = (gIdx) => commit(groups.filter((_, i) => i !== gIdx));

  const openNewBookmark = (groupIdx) => {
    setEditing({ groupIdx, bmIdx: -1, name: "", href: "https://", abbr: "", icon: "", description: "" });
  };

  const openEditBookmark = (groupIdx, bmIdx) => {
    const bm = groups[groupIdx].bookmarks[bmIdx];
    setEditing({
      groupIdx,
      bmIdx,
      name: bm.name,
      href: bm.config.href || "",
      abbr: bm.config.abbr || "",
      icon: bm.config.icon || "",
      description: bm.config.description || "",
    });
  };

  const saveBookmark = () => {
    if (!editing || !editing.name.trim()) return;
    const next = groups.map((g, gi) => {
      if (gi !== editing.groupIdx) return g;
      const cfg = {};
      if (editing.abbr.trim()) cfg.abbr = editing.abbr.trim().toUpperCase().slice(0, 3);
      if (editing.icon.trim()) cfg.icon = editing.icon.trim();
      if (editing.href.trim()) cfg.href = editing.href.trim();
      if (editing.description.trim()) cfg.description = editing.description.trim();

      const entry = { name: editing.name.trim(), config: cfg };
      const nextBookmarks =
        editing.bmIdx >= 0
          ? g.bookmarks.map((b, bi) => (bi === editing.bmIdx ? entry : b))
          : [...g.bookmarks, entry];
      return { ...g, bookmarks: nextBookmarks };
    });
    commit(next);
    setEditing(null);
  };

  const removeBookmark = (gIdx, bIdx) => {
    const next = groups.map((g, gi) =>
      gi === gIdx ? { ...g, bookmarks: g.bookmarks.filter((_, bi) => bi !== bIdx) } : g,
    );
    commit(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-white/10 bg-slate-900/70">
        <MdFolder className="w-5 h-5 text-indigo-400" />
        <input
          type="text"
          placeholder="Nuova categoria di segnalibri (es. Developer, Social, Tools)..."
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
          Aggiungi Categoria
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="text-center py-12 rounded-2xl border border-dashed border-white/15 text-slate-400 text-sm">
          Nessun segnalibro configurato.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {groups.map((group, gIdx) => (
            <div key={`${group.name}-${gIdx}`} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <MdBookmark className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-semibold text-white">{group.name}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openNewBookmark(gIdx)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 transition"
                  >
                    <MdAdd className="w-3.5 h-3.5" />
                    Link
                  </button>
                  <button
                    type="button"
                    onClick={() => removeGroup(gIdx)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                  >
                    <MdDelete className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {group.bookmarks.map((bm, bIdx) => (
                  <div
                    key={`${bm.name}-${bIdx}`}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-white/5 hover:border-indigo-500/30 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-indigo-500/15 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {bm.config.abbr || bm.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">{bm.name}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate">
                          <MdLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{bm.config.href}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditBookmark(gIdx, bIdx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/15"
                      >
                        <MdEdit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBookmark(gIdx, bIdx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15"
                      >
                        <MdDelete className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-semibold text-white">
              {editing.bmIdx >= 0 ? "Modifica Segnalibro" : "Nuovo Segnalibro"}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nome *</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="es. GitHub"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">URL *</label>
                <input
                  type="text"
                  value={editing.href}
                  onChange={(e) => setEditing({ ...editing, href: e.target.value })}
                  placeholder="https://github.com"
                  className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Sigla (abbr)</label>
                  <input
                    type="text"
                    maxLength={3}
                    value={editing.abbr}
                    onChange={(e) => setEditing({ ...editing, abbr: e.target.value })}
                    placeholder="GH"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Icona (opzionale)</label>
                  <input
                    type="text"
                    value={editing.icon}
                    onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                    placeholder="si-github"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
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
                onClick={saveBookmark}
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
