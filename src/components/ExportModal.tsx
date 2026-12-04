import { useState } from "react";
import { useApp } from "../store";
import { copyReportToClipboard, downloadPDF } from "../lib/export";
import { X, Copy, FileText, Check } from "lucide-react";

interface Props {
  show: boolean;
  onClose: () => void;
}

export default function ExportModal({ show, onClose }: Props) {
  const { state } = useApp();
  const [copied, setCopied] = useState(false);

  if (!show) return null;

  async function handleCopy() {
    await copyReportToClipboard(state);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handlePDF() {
    downloadPDF(state);
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">Export Report</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-muted/80 mb-5 leading-relaxed">
          Export the complete decision report with all persona perspectives.
        </p>

        <div className="space-y-3">
          <button
            onClick={handleCopy}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-muted/50 border border-border/50 hover:bg-muted transition-all duration-150 active:scale-[0.98] cursor-pointer"
          >
            {copied ? (
              <Check size={18} className="text-primary" />
            ) : (
              <Copy size={18} className="text-muted" />
            )}
            <div className="text-left">
              <span className="block text-sm font-medium text-foreground">
                Copy to clipboard
              </span>
              <span className="block text-[10px] text-muted/70">
                Plain text report
              </span>
            </div>
          </button>

          <button
            onClick={handlePDF}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-muted/50 border border-border/50 hover:bg-muted transition-all duration-150 active:scale-[0.98] cursor-pointer"
          >
            <FileText size={18} className="text-muted" />
            <div className="text-left">
              <span className="block text-sm font-medium text-foreground">
                Download PDF
              </span>
              <span className="block text-[10px] text-muted/70">
                Formatted document
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}