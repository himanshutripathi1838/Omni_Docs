import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileArchive,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Loader2,
  Presentation,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { API_BASE_URL, getTablePreview } from "../services/api.js";

function formatSize(bytes) {
  if (bytes === null || bytes === undefined || bytes === "" || !Number.isFinite(Number(bytes))) return "-";
  const value = Number(bytes);
  if (value <= 0) return "-";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(2)} MB`;
}

function splitFileName(filename = "") {
  const dotIndex = filename.lastIndexOf(".");
  if (dotIndex <= 0) return { baseName: filename || "omnidocs-output", extension: "" };
  return {
    baseName: filename.slice(0, dotIndex),
    extension: filename.slice(dotIndex),
  };
}

function formatTaskLabel(task = "") {
  if (!task) return "Document workflow";
  const upperWords = new Set(["pdf", "csv", "ppt", "pptx", "doc", "docx", "ocr", "jpg", "jpeg", "png", "heic", "html", "txt", "zip"]);
  return task
    .split("_")
    .filter(Boolean)
    .map((word) => (upperWords.has(word.toLowerCase()) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
}

function getFormatMeta(extension = "") {
  const ext = extension.toLowerCase();
  if (ext === ".pdf") {
    return {
      label: "PDF Document",
      short: "PDF",
      icon: FileText,
      badgeClass: "bg-rose-50 text-rose-700 ring-rose-200",
      iconWrapClass: "bg-rose-500/15 text-rose-400 ring-1 ring-rose-400/30",
    };
  }
  if (ext === ".docx" || ext === ".doc") {
    return {
      label: "Word Document",
      short: "DOCX",
      icon: FileText,
      badgeClass: "bg-blue-50 text-blue-700 ring-blue-200",
      iconWrapClass: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
    };
  }
  if (ext === ".xlsx" || ext === ".xls" || ext === ".csv") {
    return {
      label: ext === ".csv" ? "CSV Spreadsheet" : "Excel Workbook",
      short: ext.slice(1).toUpperCase(),
      icon: FileSpreadsheet,
      badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      iconWrapClass: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
    };
  }
  if (ext === ".pptx" || ext === ".ppt") {
    return {
      label: "PowerPoint Deck",
      short: ext.slice(1).toUpperCase(),
      icon: Presentation,
      badgeClass: "bg-amber-50 text-amber-700 ring-amber-200",
      iconWrapClass: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
    };
  }
  if ([".png", ".jpg", ".jpeg", ".webp", ".heic", ".heif"].includes(ext)) {
    return {
      label: "Image File",
      short: ext.slice(1).toUpperCase(),
      icon: FileImage,
      badgeClass: "bg-violet-50 text-violet-700 ring-violet-200",
      iconWrapClass: "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30",
    };
  }
  if (ext === ".zip") {
    return {
      label: "ZIP Archive",
      short: "ZIP",
      icon: FileArchive,
      badgeClass: "bg-slate-100 text-slate-700 ring-slate-200",
      iconWrapClass: "bg-slate-500/20 text-slate-200 ring-1 ring-slate-400/30",
    };
  }
  if (ext === ".html") {
    return {
      label: "HTML Document",
      short: "HTML",
      icon: FileCode2,
      badgeClass: "bg-indigo-50 text-indigo-700 ring-indigo-200",
      iconWrapClass: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30",
    };
  }
  return {
    label: ext ? `${ext.slice(1).toUpperCase()} File` : "Output File",
    short: ext ? ext.slice(1).toUpperCase() : "FILE",
    icon: FileText,
    badgeClass: "bg-slate-100 text-slate-700 ring-slate-200",
    iconWrapClass: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
  };
}

export default function PreviewModal({ result, onClose }) {
  const [tablePreview, setTablePreview] = useState(null);
  const [tablePreviewError, setTablePreviewError] = useState("");
  const [textPreview, setTextPreview] = useState("");
  const [textPreviewError, setTextPreviewError] = useState("");
  const [downloadBaseName, setDownloadBaseName] = useState("");
  const [defaultBaseName, setDefaultBaseName] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    let active = true;
    setTablePreview(null);
    setTablePreviewError("");
    setTextPreview("");
    setTextPreviewError("");
    setDownloadError("");
    setDownloaded(false);

    const filename = result?.output_filename;
    if (!filename) return undefined;

    const initialBaseName = splitFileName(result.original_filename || filename).baseName;
    setDownloadBaseName(initialBaseName);
    setDefaultBaseName(initialBaseName);

    if (/\.(txt)$/i.test(filename) && result?.preview_file_url) {
      fetch(`${API_BASE_URL}${result.preview_file_url}`)
        .then((response) => response.text())
        .then((text) => {
          if (active) setTextPreview(text);
        })
        .catch(() => {
          if (active) setTextPreviewError("Text preview could not be loaded. The download file is available.");
        });
    }

    if (!/\.(csv|xlsx)$/i.test(filename)) {
      return () => {
        active = false;
      };
    }

    getTablePreview(filename)
      .then((data) => {
        if (active) setTablePreview(data);
      })
      .catch(() => {
        if (active) setTablePreviewError("Preview could not be loaded. The download file is available.");
      });

    return () => {
      active = false;
    };
  }, [result]);

  useEffect(() => {
    if (!result) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [result, onClose]);

  if (!result) return null;

  const downloadUrl = result.output_file_url ? `${API_BASE_URL}${result.output_file_url}` : null;
  const previewUrl = result.preview_file_url ? `${API_BASE_URL}${result.preview_file_url}` : downloadUrl;
  const outputTarget = result.output_filename || result.output_file_url || "";
  const isPdfOutput = outputTarget.toLowerCase().endsWith(".pdf");
  const isImageOutput = /\.(png|jpe?g|webp)$/i.test(outputTarget);
  const isTableOutput = /\.(csv|xlsx)$/i.test(outputTarget);
  const isHtmlOutput = /\.html$/i.test(outputTarget);
  const isTextOutput = /\.txt$/i.test(outputTarget);
  const hasInlinePreview = Boolean(downloadUrl && (isPdfOutput || isImageOutput || isTableOutput || isHtmlOutput || isTextOutput));

  const outputExtension = splitFileName(result.output_filename).extension;
  const formatMeta = getFormatMeta(outputExtension);
  const FormatIcon = formatMeta.icon;
  const sourceExt = splitFileName(result.original_filename || "").extension.slice(1).toUpperCase() || (result.detected_file_type || "FILE").toUpperCase();

  const originalBytes = Number(result.original_size);
  const outputBytes = Number(result.output_size);
  const hasSizeComparison = Number.isFinite(originalBytes) && originalBytes > 0 && Number.isFinite(outputBytes) && outputBytes > 0;
  const computedReduction = hasSizeComparison ? Math.round(((originalBytes - outputBytes) / originalBytes) * 100) : null;
  const displayReduction = result.reduction_percent !== null && result.reduction_percent !== undefined ? result.reduction_percent : computedReduction;

  function normalizedDownloadName() {
    const safeBaseName = downloadBaseName.trim().replace(/[\\/:*?"<>|]+/g, "-") || splitFileName(result.output_filename).baseName;
    return `${safeBaseName}${outputExtension}`;
  }

  async function handleDownload() {
    if (!downloadUrl) return;
    setDownloadError("");
    setDownloaded(false);
    setDownloading(true);
    try {
      const response = await fetch(downloadUrl);
      if (!response.ok) throw new Error(`Download failed (${response.status})`);
      const blob = await response.blob();
      if (!blob.size) throw new Error("The output file is empty.");
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = normalizedDownloadName();
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setDownloaded(true);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (err) {
      setDownloadError(`${err.message || "Download failed."} Please try converting the file again.`);
    } finally {
      setDownloading(false);
    }
  }

  function handleBackdropMouseDown(event) {
    if (event.target === event.currentTarget) onClose?.();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
      aria-label="Download file"
      role="dialog"
      aria-modal="true"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        className={`max-h-[92dvh] w-full ${
          isPdfOutput || isImageOutput || isTableOutput || isHtmlOutput ? "max-w-4xl" : "max-w-xl"
        } overflow-y-auto rounded-2xl border border-slate-200/80 bg-white shadow-2xl`}
      >
        {/* Top Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-5 text-white sm:px-7 sm:py-6">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl" aria-hidden="true" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-4">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${formatMeta.iconWrapClass}`}>
                <FormatIcon size={24} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    Ready to download
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold tracking-wide text-slate-200">
                    {formatMeta.short}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  {formatMeta.label} ready
                </h2>
                <p className="mt-1 truncate text-sm text-slate-300" title={result.original_filename}>
                  {result.original_filename || result.output_filename}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-5 p-5 sm:p-7">
          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Workflow</p>
              <p className="mt-1 truncate text-sm font-extrabold text-slate-900" title={formatTaskLabel(result.detected_task)}>
                {formatTaskLabel(result.detected_task)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Original size</p>
              <p className="mt-1 text-sm font-extrabold text-slate-900">{formatSize(result.original_size)}</p>
            </div>

            <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 sm:col-span-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Output size</p>
                {displayReduction !== null && displayReduction > 0 && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                    -{displayReduction}%
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-extrabold text-slate-900">{formatSize(result.output_size)}</p>
            </div>
          </div>

          {/* Target Compression Status (only when target_size is returned) */}
          {result.target_size && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-xs font-bold text-blue-900">
              <span>Target limit: {formatSize(result.target_size)}</span>
              <span className={`rounded-full px-2.5 py-0.5 ${result.target_achieved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {result.target_achieved ? "Target size achieved" : "Best possible compression"}
              </span>
            </div>
          )}

          {/* Status Message / Warning */}
          {(result.message || result.warning) && (
            <div className="space-y-2.5">
              {result.message && (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-2.5 text-sm font-medium text-emerald-950">
                  <Sparkles size={16} className="shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{result.message}</span>
                </div>
              )}
              {result.warning && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950" role="status">
                  <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>{result.warning}</span>
                </div>
              )}
            </div>
          )}

          {/* Non-previewable file visual conversion card (e.g. DOCX, PPTX, ZIP) */}
          {downloadUrl && !hasInlinePreview && (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-extrabold text-slate-700 shadow-sm">
                    {sourceExt}
                  </span>
                  <ArrowRight size={14} className="text-slate-400" aria-hidden="true" />
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ring-1 ${formatMeta.badgeClass}`}>
                    {formatMeta.short}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900" title={result.output_filename}>
                    {normalizedDownloadName()}
                  </p>
                  <p className="text-xs text-slate-500">Converted and ready to save to your device</p>
                </div>
              </div>
            </div>
          )}

          {/* Inline Previews for PDF / Image / Table / HTML / Text */}
          {downloadUrl && isPdfOutput && (
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  <Eye size={15} className="text-brand" aria-hidden="true" />
                  PDF Preview
                </div>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-brand transition hover:bg-blue-50"
                >
                  Open tab
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
              <iframe className="pdf-preview-frame border-0" src={previewUrl} title={`Preview of ${result.output_filename || result.original_filename}`} />
            </section>
          )}

          {downloadUrl && isImageOutput && (
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  <Eye size={15} className="text-brand" aria-hidden="true" />
                  Image Preview
                </div>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-brand transition hover:bg-blue-50"
                >
                  Full size
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
              <div className="p-3">
                <img className="max-h-[520px] w-full rounded-lg bg-white object-contain" src={previewUrl} alt={`Preview of ${result.output_filename || result.original_filename}`} />
              </div>
            </section>
          )}

          {downloadUrl && isTableOutput && (
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  <Eye size={15} className="text-brand" aria-hidden="true" />
                  Table Preview
                </div>
                {tablePreview?.row_count && (
                  <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                    {tablePreview.row_count} rows
                  </span>
                )}
              </div>
              <div className="max-h-[420px] overflow-auto">
                {tablePreview?.rows?.length ? (
                  <table className="min-w-full border-collapse text-left text-sm">
                    <tbody>
                      {tablePreview.rows.map((row, rowIndex) => (
                        <tr key={`${rowIndex}-${row.join("|")}`} className={rowIndex === 0 ? "bg-slate-100 font-semibold" : "odd:bg-white even:bg-slate-50/60"}>
                          {row.map((cell, cellIndex) => (
                            <td key={`${rowIndex}-${cellIndex}`} className="max-w-[260px] whitespace-pre-wrap border border-slate-200 px-3 py-2 align-top text-slate-800">
                              {cell || "\u00a0"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="p-4 text-sm font-semibold text-slate-600">{tablePreviewError || "Preview loading..."}</p>
                )}
              </div>
              {tablePreview?.truncated && (
                <p className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-500">
                  Showing first {tablePreview.rows.length} rows of {tablePreview.row_count}. Download the full file for all rows.
                </p>
              )}
            </section>
          )}

          {downloadUrl && isHtmlOutput && (
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  <Eye size={15} className="text-brand" aria-hidden="true" />
                  HTML Preview
                </div>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-brand transition hover:bg-blue-50"
                >
                  Open tab
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
              <iframe className="pdf-preview-frame border-0" src={previewUrl} title={`Preview of ${result.output_filename || result.original_filename}`} />
            </section>
          )}

          {downloadUrl && isTextOutput && (
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-200">
                  <Eye size={15} className="text-blue-400" aria-hidden="true" />
                  Extracted Text Preview
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">UTF-8</span>
              </div>
              <pre className="max-h-[380px] overflow-auto p-4 text-sm leading-6 text-slate-100">
                {textPreview || textPreviewError || "Preview loading..."}
              </pre>
            </section>
          )}

          {/* Rename & Download Action Box */}
          {downloadUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-bold text-slate-800" htmlFor="download-name">
                  Download file name
                </label>
                {downloadBaseName !== defaultBaseName ? (
                  <button
                    type="button"
                    onClick={() => setDownloadBaseName(defaultBaseName)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 transition hover:text-slate-800"
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    Reset name
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-slate-500">Extension locked</span>
                )}
              </div>

              <div className="mt-2.5 flex min-h-12 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm transition focus-within:border-brand focus-within:ring-4 focus-within:ring-blue-100">
                <span className="flex items-center pl-3.5 text-slate-400">
                  <FormatIcon size={17} aria-hidden="true" />
                </span>
                <input
                  id="download-name"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-400"
                  value={downloadBaseName}
                  onChange={(event) => {
                    setDownloadBaseName(event.target.value);
                    setDownloaded(false);
                  }}
                  placeholder={splitFileName(result.output_filename).baseName}
                />
                {outputExtension && (
                  <span className="flex items-center border-l border-slate-200 bg-slate-100 px-3.5 text-sm font-extrabold text-slate-700">
                    {outputExtension}
                  </span>
                )}
              </div>

              {downloadError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700" role="alert">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{downloadError}</span>
                </div>
              )}

              <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary w-full justify-center rounded-xl sm:w-auto"
                >
                  Done
                </button>
                <button
                  className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
                    downloaded
                      ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600"
                      : "bg-brand hover:bg-blue-700 focus-visible:outline-brand"
                  }`}
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  {downloading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                      Downloading...
                    </>
                  ) : downloaded ? (
                    <>
                      <Check size={17} aria-hidden="true" />
                      Downloaded {formatMeta.short}
                    </>
                  ) : (
                    <>
                      <Download size={17} aria-hidden="true" />
                      Download {formatMeta.short}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
