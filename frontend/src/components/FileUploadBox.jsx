import { useMemo, useState } from "react";

import Button from "./Button";

function formatFileSize(file) {
  if (!file?.size) {
    return "Unknown size";
  }
  if (file.size < 1024 * 1024) {
    return `${Math.round(file.size / 1024)} KB`;
  }
  return `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
}

function FileUploadBox({ onUpload, loading, error }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const statusLines = useMemo(() => {
    if (!loading) {
      return [];
    }
    return [
      "Reading invoice data...",
      "Extracting supplier, date, tax, and total...",
    ];
  }, [loading]);

  function selectFile(nextFile) {
    if (nextFile) {
      setFile(nextFile);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file) {
      return;
    }
    await onUpload(file);
  }

  function handleDragOver(event) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer?.files?.[0]);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        data-testid="file-drop-zone"
        className={`rounded-[10px] border border-dashed bg-surface p-6 ${
          isDragging ? "border-primary bg-info-bg" : "border-border"
        }`.trim()}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-text-primary">Upload invoice or receipt</h2>
            <p className="mt-1 text-[13px] text-text-secondary">
              Accepted file types: PDF, JPG, PNG. Additional common image and text formats are also supported.
            </p>
            <p className="mt-1 text-[12px] text-text-muted">Maximum file size: 10 MB.</p>
          </div>
          <label className="inline-flex cursor-pointer">
            <span className="sr-only">Choose file</span>
            <input
              aria-label="Invoice file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff,.txt,.csv,.json,.xml,.html,.htm,image/*,text/*,application/pdf"
              className="sr-only"
              onChange={(event) => selectFile(event.target.files?.[0])}
            />
            <span className="inline-flex h-10 items-center rounded-lg border border-border bg-surface px-4 text-[14px] font-medium text-text-primary hover:bg-slate-50">
              Choose file
            </span>
          </label>
        </div>

        <div className="mt-5 rounded-[8px] border border-border bg-app-bg px-4 py-5 text-center">
          <p className="text-[14px] font-medium text-text-primary">Drag and drop a document here</p>
          <p className="mt-1 text-[13px] text-text-secondary">
            Or use the file selector to upload a new invoice.
          </p>
        </div>

        {file ? (
          <div className="mt-4 rounded-[8px] border border-border bg-surface px-4 py-3">
            <p className="text-[13px] font-medium text-text-primary">{file.name}</p>
            <p className="mt-1 text-[12px] text-text-muted">
              {formatFileSize(file)} • Ready to process
            </p>
          </div>
        ) : null}

        {statusLines.length > 0 ? (
          <div className="mt-4 rounded-[8px] border border-blue-100 bg-info-bg px-4 py-3">
            {statusLines.map((line) => (
              <p key={line} className="text-[13px] text-text-primary">
                {line}
              </p>
            ))}
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error">
            {error}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button type="submit" variant="primary" disabled={!file || loading}>
          {loading ? "Processing file..." : "Upload invoice"}
        </Button>
      </div>
    </form>
  );
}

export default FileUploadBox;
