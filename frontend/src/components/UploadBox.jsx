import { useRef, useState } from "react";
import { FileUp } from "lucide-react";

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadBox({ file, onFileChange, accept, title = "Upload your document", description }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const tooLarge = Boolean(file && file.size > 3 * 1024 * 1024);

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    const nextFile = event.dataTransfer.files?.[0];
    if (nextFile) onFileChange(nextFile);
  }

  return (
    <section
      className={`upload-zone ${isDragging ? "border-brand bg-blue-50" : "border-slate-300 bg-white"}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        onChange={(event) => onFileChange(event.target.files?.[0] || null)}
        accept={accept || ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.tif,.tiff,.heic,.heif,.xlsx,.xls,.csv,.ppt,.pptx,.txt,.md,.markdown"}
      />
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-slate-900 text-white">
        <FileUp size={24} aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-xl font-bold text-slate-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
        {description || "Drop PDF, Word, Image, Excel, PowerPoint, scanned files, or choose a file from your device."}
      </p>
      <button className="btn-primary mt-5" type="button" onClick={() => inputRef.current?.click()}>
        Choose file
      </button>
      {file && (
        <div className="mt-4 flex flex-col items-center gap-1">
          <p
            className={`rounded-md px-4 py-2 text-sm font-semibold ${
              tooLarge ? "border border-red-200 bg-red-50 text-red-700" : "bg-slate-100 text-slate-700"
            }`}
          >
            Selected: {file.name} ({formatFileSize(file.size)})
          </p>
          {tooLarge && (
            <p className="text-xs font-bold text-red-600">
              File exceeds 3 MB limit. Choose a file under 3 MB.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
