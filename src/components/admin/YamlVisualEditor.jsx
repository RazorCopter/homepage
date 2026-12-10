import { useState } from "react";
import { MdAdd, MdDelete, MdExpandLess, MdExpandMore } from "react-icons/md";

function inferType(value) {
  if (value === null || value === undefined) return "string";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return "number";
  if (Array.isArray(value)) return "array";
  if (typeof value === "object") return "object";
  return "string";
}

function defaultForType(type) {
  switch (type) {
    case "boolean":
      return false;
    case "number":
      return 0;
    case "array":
      return [];
    case "object":
      return {};
    default:
      return "";
  }
}

function FieldNode({ label, value, onChange, onRemove, depth = 0 }) {
  const [collapsed, setCollapsed] = useState(depth > 2);
  const [newKey, setNewKey] = useState("");
  const [newType, setNewType] = useState("string");

  const type = inferType(value);

  if (type === "object" && value !== null) {
    const entries = Object.entries(value);
    const handleAddKey = () => {
      const trimmed = newKey.trim();
      if (!trimmed || Object.prototype.hasOwnProperty.call(value, trimmed)) return;
      onChange({ ...value, [trimmed]: defaultForType(newType) });
      setNewKey("");
    };

    return (
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-1.5 text-sm font-semibold text-white hover:text-indigo-300 transition"
          >
            {collapsed ? <MdExpandMore className="w-4 h-4" /> : <MdExpandLess className="w-4 h-4" />}
            <span>{label || "Root"}</span>
            <span className="text-xs font-normal text-slate-400">({entries.length})</span>
          </button>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              title="Rimuovi"
              className="p-1 text-rose-400 hover:bg-rose-500/15 rounded-lg"
            >
              <MdDelete className="w-4 h-4" />
            </button>
          )}
        </div>

        {!collapsed && (
          <div className="space-y-2.5 pl-3 border-l border-white/10">
            {entries.map(([k, v]) => (
              <FieldNode
                key={k}
                label={k}
                value={v}
                depth={depth + 1}
                onChange={(updated) => onChange({ ...value, [k]: updated })}
                onRemove={() => {
                  const next = { ...value };
                  delete next[k];
                  onChange(next);
                }}
              />
            ))}

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Nuova chiave..."
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddKey()}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-white/10 bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-white/10 bg-slate-950 text-white"
              >
                <option value="string">Testo</option>
                <option value="number">Numero</option>
                <option value="boolean">Booleano</option>
                <option value="object">Oggetto</option>
                <option value="array">Lista</option>
              </select>
              <button
                type="button"
                onClick={handleAddKey}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
              >
                <MdAdd className="w-3.5 h-3.5" />
                Aggiungi
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (type === "array") {
    const handleAddItem = () => onChange([...value, defaultForType(newType)]);

    return (
      <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-1.5 text-sm font-semibold text-white hover:text-indigo-300 transition"
          >
            {collapsed ? <MdExpandMore className="w-4 h-4" /> : <MdExpandLess className="w-4 h-4" />}
            <span>{label || "Lista"}</span>
            <span className="text-xs font-normal text-slate-400">[{value.length}]</span>
          </button>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              title="Rimuovi"
              className="p-1 text-rose-400 hover:bg-rose-500/15 rounded-lg"
            >
              <MdDelete className="w-4 h-4" />
            </button>
          )}
        </div>

        {!collapsed && (
          <div className="space-y-2.5 pl-3 border-l border-white/10">
            {value.map((item, idx) => (
              <FieldNode
                key={idx}
                label={`#${idx + 1}`}
                value={item}
                depth={depth + 1}
                onChange={(updated) => {
                  const next = [...value];
                  next[idx] = updated;
                  onChange(next);
                }}
                onRemove={() => onChange(value.filter((_, i) => i !== idx))}
              />
            ))}

            <div className="flex items-center gap-2 pt-1">
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-white/10 bg-slate-950 text-white"
              >
                <option value="object">Oggetto</option>
                <option value="string">Testo</option>
                <option value="number">Numero</option>
                <option value="boolean">Booleano</option>
                <option value="array">Lista</option>
              </select>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
              >
                <MdAdd className="w-3.5 h-3.5" />
                Aggiungi elemento
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <label className="text-xs font-mono text-slate-300 min-w-[140px] truncate" title={label}>
        {label}
      </label>
      <div className="flex items-center gap-2 flex-1">
        {type === "boolean" ? (
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded accent-indigo-500"
          />
        ) : type === "number" ? (
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-white/10 bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        ) : (
          <input
            type="text"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-white/10 bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            title="Rimuovi"
            className="p-1 text-rose-400 hover:bg-rose-500/15 rounded-lg shrink-0"
          >
            <MdDelete className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function YamlVisualEditor({ data, onChange }) {
  if (data === null || data === undefined) {
    return (
      <div className="p-10 text-center rounded-2xl border border-dashed border-white/15 bg-slate-900/40 space-y-4">
        <p className="text-sm text-slate-400">Questo file di configurazione è vuoto.</p>
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => onChange({})}
            className="px-4 py-2 text-xs font-medium rounded-xl bg-indigo-600 text-white hover:bg-indigo-500"
          >
            Inizializza come Oggetto
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            className="px-4 py-2 text-xs font-medium rounded-xl bg-white/10 text-white hover:bg-white/15"
          >
            Inizializza come Lista
          </button>
        </div>
      </div>
    );
  }

  return <FieldNode label="Configurazione" value={data} onChange={onChange} depth={0} />;
}
