import Head from "next/head";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MdArrowBack,
  MdBackup,
  MdBookmark,
  MdCheckCircle,
  MdCloudQueue,
  MdCode,
  MdDashboard,
  MdDns,
  MdDownload,
  MdErrorOutline,
  MdLayers,
  MdSave,
  MdSettings,
  MdStorage,
  MdUploadFile,
  MdViewQuilt,
  MdWidgets,
} from "react-icons/md";
import BookmarksEditor from "components/admin/BookmarksEditor";
import ServicesEditor from "components/admin/ServicesEditor";
import SettingsEditor from "components/admin/SettingsEditor";
import WidgetsEditor from "components/admin/WidgetsEditor";
import YamlVisualEditor from "components/admin/YamlVisualEditor";

const NAV_ITEMS = [
  { id: "settings.yaml", label: "Impostazioni", subtitle: "Tema, sfondo e API", icon: MdSettings },
  { id: "services.yaml", label: "Servizi", subtitle: "Gruppi e card servizi", icon: MdDns },
  { id: "widgets.yaml", label: "Widget", subtitle: "Risorse, meteo, ricerca", icon: MdWidgets },
  { id: "bookmarks.yaml", label: "Segnalibri", subtitle: "Link rapidi", icon: MdBookmark },
  { id: "docker.yaml", label: "Docker", subtitle: "Host e socket Docker", icon: MdLayers },
  { id: "kubernetes.yaml", label: "Kubernetes", subtitle: "Cluster K8s", icon: MdCloudQueue },
  { id: "proxmox.yaml", label: "Proxmox", subtitle: "Nodi Proxmox VE", icon: MdStorage },
  { id: "backup", label: "Backup & Ripristino", subtitle: "Esporta o importa YAML", icon: MdBackup },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("settings.yaml");
  const [mode, setMode] = useState("visual"); // "visual" | "raw"
  const [parsed, setParsed] = useState(null);
  const [raw, setRaw] = useState("");
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const fileInputRef = useRef(null);

  const isBackupTab = activeTab === "backup";
  const activeMeta = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];

  const loadConfig = useCallback(async (file) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/config?file=${encodeURIComponent(file)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore durante il caricamento");
      setParsed(data.parsed ?? null);
      setRaw(data.raw ?? "");
      setDirty(false);
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isBackupTab) return undefined;
    let cancelled = false;
    fetch(`/api/admin/config?file=${encodeURIComponent(activeTab)}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) throw new Error(data.error || "Errore durante il caricamento");
        setParsed(data.parsed ?? null);
        setRaw(data.raw ?? "");
        setDirty(false);
        setStatus(null);
      })
      .catch((err) => {
        if (!cancelled) setStatus({ type: "error", message: err.message });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, isBackupTab]);

  const handleParsedChange = (next) => {
    setParsed(next);
    setDirty(true);
  };

  const handleRawChange = (next) => {
    setRaw(next);
    setDirty(true);
  };

  const handleSave = async () => {
    if (isBackupTab) return;
    setSaving(true);
    setStatus(null);
    try {
      const body = mode === "raw" ? { file: activeTab, raw } : { file: activeTab, parsed };
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Errore durante il salvataggio");
      setParsed(data.parsed ?? null);
      setRaw(data.raw ?? "");
      setDirty(false);
      setStatus({ type: "success", message: `${activeTab} salvato correttamente.` });
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadBackup = () => {
    const link = document.createElement("a");
    link.href = "/api/admin/backup";
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleImportFiles = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    setStatus(null);
    try {
      let filesPayload = {};

      if (selectedFiles.length === 1 && selectedFiles[0].name.endsWith(".json")) {
        const text = await selectedFiles[0].text();
        const json = JSON.parse(text);
        if (!json.files || typeof json.files !== "object") {
          throw new Error("Formato JSON non valido: manca il campo 'files'.");
        }
        filesPayload = json.files;
      } else {
        for (const f of selectedFiles) {
          filesPayload[f.name] = await f.text();
        }
      }

      const res = await fetch("/api/admin/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: filesPayload }),
      });
      const data = await res.json();
      if (!res.ok) {
        const detailMsg = data.details ? data.details.map((d) => `${d.file}: ${d.error}`).join("; ") : data.error;
        throw new Error(detailMsg || "Ripristino fallito");
      }

      setStatus({
        type: "success",
        message: `Ripristinati correttamente: ${data.restored.join(", ")}`,
      });
      if (!isBackupTab) loadConfig(activeTab);
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const renderVisualEditor = () => {
    switch (activeTab) {
      case "settings.yaml":
        return <SettingsEditor data={parsed} onChange={handleParsedChange} />;
      case "services.yaml":
        return <ServicesEditor data={parsed} onChange={handleParsedChange} />;
      case "bookmarks.yaml":
        return <BookmarksEditor data={parsed} onChange={handleParsedChange} />;
      case "widgets.yaml":
        return <WidgetsEditor data={parsed} onChange={handleParsedChange} />;
      default:
        return <YamlVisualEditor data={parsed} onChange={handleParsedChange} />;
    }
  };

  return (
    <>
      <Head>
        <title>Homepage Studio — Admin</title>
      </Head>

      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
        {/* Sidebar */}
        <aside className="w-full md:w-64 lg:w-72 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-slate-900/80 backdrop-blur-xl flex flex-col">
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <MdDashboard className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white tracking-tight">Homepage Studio</div>
                <div className="text-[11px] text-slate-400">Pannello di Controllo</div>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== "backup") setLoading(true);
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${
                    active
                      ? "bg-indigo-500/20 text-white border border-indigo-500/30 shadow-sm"
                      : "text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? "text-indigo-400" : "text-slate-500"}`} />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10">
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 transition"
            >
              <MdArrowBack className="w-4 h-4" />
              Torna alla Dashboard
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 px-6 py-4 bg-slate-950/80 backdrop-blur-xl border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-lg font-bold text-white">{activeMeta.label}</h1>
                  {!isBackupTab && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-400">
                      {activeTab}
                    </span>
                  )}
                  {dirty && !isBackupTab && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Modifiche non salvate
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{activeMeta.subtitle}</p>
              </div>
            </div>

            {!isBackupTab && (
              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-xl bg-slate-900 p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setMode("visual")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                      mode === "visual" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <MdViewQuilt className="w-4 h-4" />
                    Visuale
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("raw")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                      mode === "raw" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <MdCode className="w-4 h-4" />
                    YAML
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || loading}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition"
                >
                  <MdSave className="w-4 h-4" />
                  {saving ? "Salvataggio..." : "Salva"}
                </button>
              </div>
            )}
          </header>

          {/* Body */}
          <main className="flex-1 p-6 max-w-6xl w-full mx-auto space-y-6">
            {status && (
              <div
                className={`flex items-center gap-2.5 p-4 rounded-2xl text-sm font-medium border ${
                  status.type === "success"
                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                    : "bg-rose-500/10 text-rose-300 border-rose-500/30"
                }`}
              >
                {status.type === "success" ? (
                  <MdCheckCircle className="w-5 h-5 shrink-0" />
                ) : (
                  <MdErrorOutline className="w-5 h-5 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            {isBackupTab ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Export Card */}
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center">
                      <MdDownload className="w-6 h-6" />
                    </div>
                    <h2 className="text-base font-semibold text-white">Esporta Backup Completo</h2>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      Scarica un singolo file <code className="text-indigo-300">.json</code> contenente tutti i file
                      YAML attuali (settings, services, widgets, bookmarks, docker, kubernetes, proxmox).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition"
                  >
                    <MdDownload className="w-5 h-5" />
                    Scarica Backup (.json)
                  </button>
                </div>

                {/* Import Card */}
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                      <MdUploadFile className="w-6 h-6" />
                    </div>
                    <h2 className="text-base font-semibold text-white">Importa Backup o File YAML</h2>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      Carica un backup <code className="text-emerald-300">.json</code> generato in precedenza oppure
                      seleziona uno o più file <code className="text-emerald-300">.yaml</code> singoli. La sintassi
                      viene validata prima della scrittura.
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition"
                    >
                      <MdUploadFile className="w-5 h-5" />
                      Seleziona File da Importare
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.yaml,.yml"
                      multiple
                      onChange={handleImportFiles}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>
            ) : loading ? (
              <div className="py-20 text-center text-sm text-slate-400">Caricamento di {activeTab}...</div>
            ) : mode === "visual" ? (
              renderVisualEditor()
            ) : (
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/10 text-xs font-mono text-slate-400 flex items-center justify-between">
                  <span>{activeTab}</span>
                  <span>Modalità Raw YAML</span>
                </div>
                <textarea
                  value={raw}
                  onChange={(e) => handleRawChange(e.target.value)}
                  spellCheck={false}
                  rows={24}
                  className="w-full font-mono text-xs p-5 bg-slate-950/90 text-indigo-100 focus:outline-none leading-relaxed"
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
