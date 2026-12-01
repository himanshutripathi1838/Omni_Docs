import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  FileArchive,
  FileCog,
  FileDown,
  FileSearch,
  FileSpreadsheet,
  FileStack,
  FileText,
  FileUp,
  HardDrive,
  Image as ImageIcon,
  Layers,
  Loader2,
  Presentation,
  RefreshCw,
  ScanText,
  Table2,
  UploadCloud,
} from "lucide-react";
import Sidebar from "../components/Sidebar.jsx";
import { getOcrStatus } from "../services/api.js";

const workspaceModes = [
  {
    title: "Upload & Smart Command",
    description: "Run any conversion, compression, crop, or OCR workflow using presets or natural commands.",
    to: "/upload",
    cta: "Open Upload",
    icon: UploadCloud,
    accent: "bg-blue-50 text-brand",
  },
  {
    title: "Batch Processing",
    description: "Queue multiple files at once and run one shared workflow with per-file status and downloads.",
    to: "/batch",
    cta: "Open Batch",
    icon: FileStack,
    accent: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Manual Document Editor",
    description: "Edit PDF, Word, Excel, CSV, and PowerPoint files directly or run PDF Find & Replace.",
    to: "/editor",
    cta: "Open Editor",
    icon: FileCog,
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Image OCR & Canvas Studio",
    description: "Rotate, adjust brightness/contrast, erase old text, add overlays, and export to PDF or Word.",
    to: "/upload?task=ocr-extract",
    cta: "Open Image OCR",
    icon: ScanText,
    accent: "bg-violet-50 text-violet-600",
  },
];

const quickTools = [
  { name: "PDF to Word", tag: "Convert", to: "/upload?task=pdf-to-word", icon: FileDown },
  { name: "PDF to Excel", tag: "Spreadsheet", to: "/upload?task=pdf-to-excel", icon: FileSpreadsheet },
  { name: "PDF to CSV", tag: "Data", to: "/upload?task=pdf-to-csv", icon: Table2 },
  { name: "PDF to PowerPoint", tag: "Slides", to: "/upload?task=pdf-to-powerpoint", icon: Presentation },
  { name: "Word to PDF", tag: "Convert", to: "/upload?task=word-to-pdf", icon: FileUp },
  { name: "PDF Compress", tag: "Optimize", to: "/upload?task=pdf-compress", icon: FileArchive },
  { name: "Image Compress", tag: "Optimize", to: "/upload?task=image-compress", icon: ImageIcon },
  { name: "Scanned PDF Text", tag: "OCR", to: "/upload?task=scanned-pdf-to-editable-text", icon: FileSearch },
  { name: "PDF Editor", tag: "Edit", to: "/editor?type=pdf", icon: FileText },
  { name: "Word Editor", tag: "Edit", to: "/editor?type=word", icon: FileText },
  { name: "Excel Editor", tag: "Edit", to: "/editor?type=excel", icon: FileSpreadsheet },
  { name: "PowerPoint Editor", tag: "Edit", to: "/editor?type=powerpoint", icon: Presentation },
];

const formatGroups = [
  {
    label: "Documents & Decks",
    formats: ["PDF", "DOCX", "DOC", "PPTX", "MD", "HTML", "TXT"],
  },
  {
    label: "Spreadsheets & Data",
    formats: ["XLSX", "XLS", "CSV", "ZIP"],
  },
  {
    label: "Images",
    formats: ["JPG", "JPEG", "PNG", "WEBP", "TIFF", "HEIC"],
  },
];

const sampleCommands = [
  { command: "Convert this PDF to Word", task: "pdf-to-word" },
  { command: "Convert this PDF to Excel", task: "pdf-to-excel" },
  { command: "Reduce PDF size", task: "pdf-compress" },
  { command: "Convert scanned PDF to editable text", task: "scanned-pdf-to-editable-text" },
  { command: "Convert Markdown to PowerPoint", task: "markdown-to-powerpoint" },
];

export default function Dashboard() {
  const [engineState, setEngineState] = useState({
    status: "checking",
    ocrAvailable: false,
    languages: [],
  });

  const checkEngineStatus = useCallback(async () => {
    setEngineState((prev) => ({ ...prev, status: "checking" }));
    try {
      const data = await getOcrStatus();
      setEngineState({
        status: "online",
        ocrAvailable: Boolean(data?.available),
        languages: Array.isArray(data?.languages) ? data.languages : [],
      });
    } catch {
      setEngineState({
        status: "offline",
        ocrAvailable: false,
        languages: [],
      });
    }
  }, []);

  useEffect(() => {
    checkEngineStatus();
  }, [checkEngineStatus]);

  return (
    <div className="workspace-shell">
      <Sidebar />
      <section className="workspace-main space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="section-kicker">Overview</p>
            <h1 className="page-title">Document command center</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Launch conversions, batch jobs, OCR extraction, or manual document editing from one workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link className="btn-secondary" to="/editor">
              <FileCog size={17} aria-hidden="true" />
              Open Editor
            </Link>
            <Link className="btn-primary" to="/upload">
              <UploadCloud size={17} aria-hidden="true" />
              Upload document
            </Link>
          </div>
        </div>

        {/* Workspace Summary & Live Engine Status */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-brand">
                <Layers size={19} aria-hidden="true" />
              </span>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-brand">Active</span>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-slate-950">28 Workflows</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">Convert, compress, crop, OCR &amp; export</p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <FileCog size={19} aria-hidden="true" />
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">Inline</span>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-slate-950">5 Editors</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">PDF, Word, Excel, CSV &amp; PowerPoint</p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <HardDrive size={19} aria-hidden="true" />
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">Per file</span>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-slate-950">3 MB Max</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">Direct browser upload &amp; export limit</p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Activity size={19} aria-hidden="true" />
              </span>
              {engineState.status === "checking" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-brand">
                  <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                  Checking
                </span>
              ) : engineState.status === "online" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  Online
                </span>
              ) : (
                <button
                  type="button"
                  onClick={checkEngineStatus}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  Retry
                </button>
              )}
            </div>
            <p className="mt-4 text-2xl font-extrabold text-slate-950">
              {engineState.status === "checking"
                ? "Waking API..."
                : engineState.status === "online"
                  ? engineState.ocrAvailable
                    ? "OCR Ready"
                    : "API Ready"
                  : "Sleeping"}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {engineState.status === "online"
                ? engineState.languages.length
                  ? `Tesseract: ${engineState.languages.filter((lang) => lang !== "osd").slice(0, 4).join(", ").toUpperCase()}`
                  : "Document processing engine connected"
                : engineState.status === "checking"
                  ? "Connecting to processing engine"
                  : "Backend may be waking up from idle"}
            </p>
          </article>
        </div>

        {/* Core Workspace Modes */}
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">Workspace tools</h2>
              <p className="text-sm text-slate-500">Choose how you want to work on your document.</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {workspaceModes.map(({ title, description, to, cta, icon: Icon, accent }) => (
              <Link
                key={title}
                to={to}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-soft"
              >
                <div className="flex items-start gap-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-950">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{description}</p>
                  </div>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-brand">
                  {cta}
                  <ArrowRight size={15} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Quick Launch Workflows */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">Quick workflows</h2>
              <p className="text-sm text-slate-500">Jump straight into popular conversions and editors.</p>
            </div>
            <Link className="inline-flex items-center gap-1 text-sm font-extrabold text-brand hover:underline" to="/upload">
              View all 28 workflows
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {quickTools.map(({ name, tag, to, icon: Icon }) => (
              <Link
                key={name}
                to={to}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition hover:border-blue-200 hover:bg-blue-50/30"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition group-hover:bg-blue-100 group-hover:text-brand">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-950">{name}</p>
                    <p className="text-xs font-semibold text-slate-500">{tag}</p>
                  </div>
                </div>
                <ArrowRight size={15} className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        {/* Supported Formats & Smart Command Guide */}
        <section className="grid gap-6 xl:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-950">Supported file formats</h2>
            <p className="mt-1 text-sm text-slate-500">Upload any of these formats for conversion, OCR, or editing.</p>
            <div className="mt-4 space-y-4">
              {formatGroups.map((group) => (
                <div key={group.label}>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">{group.label}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {group.formats.map((format) => (
                      <span
                        key={format}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-extrabold text-slate-700"
                      >
                        .{format.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Bot size={18} className="text-brand" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-slate-950">Smart Command Box examples</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">Click any workflow below to launch it directly.</p>
            <div className="mt-4 space-y-2.5">
              {sampleCommands.map((item) => (
                <Link
                  key={item.command}
                  to={`/upload?task=${item.task}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-blue-200 hover:bg-blue-50/50"
                >
                  <span className="truncate">&ldquo;{item.command}&rdquo;</span>
                  <ArrowRight size={15} className="shrink-0 text-brand" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </article>
        </section>
      </section>
    </div>
  );
}
