"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FileUp,
  RefreshCw,
  Search,
  UploadCloud,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

interface RecentDoc {
  id: string;
  name: string;
  status: "Completed" | "Processing" | "Failed";
  type: string;
  date: string;
  size: string;
  url?: string;
}

const seedDocs: RecentDoc[] = [
  {
    id: "1",
    name: "Centrifugal_Pump_P204_Manual.pdf",
    status: "Completed",
    type: "Manual",
    date: "Just now",
    size: "4.2 MB",
  },
  {
    id: "2",
    name: "Q3_Inspection_Report_Boiler.docx",
    status: "Processing",
    type: "Report",
    date: "2h ago",
    size: "1.1 MB",
  },
  {
    id: "3",
    name: "Safety_SOP_Confined_Space.pdf",
    status: "Completed",
    type: "SOP",
    date: "1d ago",
    size: "780 KB",
  },
  {
    id: "4",
    name: "Compressor_C101_PnID.dwg",
    status: "Completed",
    type: "P&ID",
    date: "3d ago",
    size: "12.4 MB",
  },
  {
    id: "5",
    name: "Annual_Compliance_Audit_2024.pdf",
    status: "Failed",
    type: "Audit",
    date: "4d ago",
    size: "3.6 MB",
  },
];

const statusVariant = {
  Completed: "success",
  Processing: "info",
  Failed: "danger",
} as const;

const ACCEPT = ".pdf,.docx,.doc,.ppt,.pptx,.xls,.xlsx,.dwg,.png,.jpg,.jpeg";

export default function DocumentsPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [filter, setFilter] = useState("");
  const [documents, setDocuments] = useState<RecentDoc[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { token } = useAuthStore();

  const fetchDocuments = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/documents`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (response.ok) {
        const data = await response.json();
        const mapped = data.map((d: any) => ({
          id: d.id.toString(),
          name: d.title,
          status: "Completed",
          type: d.file_type || "Unknown",
          date: new Date().toLocaleDateString(),
          size: "Unknown",
          url: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/${d.file_path.replace(/\\/g, "/")}`
        }));
        setDocuments(mapped);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [token]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    setUploadStatus("idle");
    setErrorMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/documents/upload`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        },
      );
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText || response.status}`);
      }
      setUploadStatus("success");
      fetchDocuments();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setUploadStatus("error");
      setErrorMessage(message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const deleteDocument = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/documents/${id}`,
        {
          method: "DELETE",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      if (response.ok) {
        fetchDocuments();
      } else {
        alert("Failed to delete document");
      }
    } catch (err) {
      alert("Failed to delete document");
    }
  };

  const filteredDocs = documents.filter((d) =>
    filter ? d.name.toLowerCase().includes(filter.toLowerCase()) : true,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Document Intelligence"
        title="Document Library"
        description="Drop in P&IDs, SOPs, manuals and inspection reports. The ingestion pipeline extracts entities and links them into the knowledge graph automatically."
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="overflow-hidden">
          <div
            className={cn(
              "relative flex flex-col items-center justify-center gap-4 px-8 py-12 text-center transition-all",
              isDragging && "bg-accent-500/5",
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
            }}
          >
            {isDragging && (
              <div className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-dashed border-accent-400/60" />
            )}
            <div
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-2xl border transition-all",
                isDragging
                  ? "border-accent-400/50 bg-accent-500/15 text-accent-200"
                  : "border-white/10 bg-white/5 text-ink-300",
              )}
            >
              {uploading ? (
                <RefreshCw className="h-7 w-7 animate-spin text-accent-300" />
              ) : isDragging ? (
                <FileUp className="h-7 w-7" />
              ) : (
                <UploadCloud className="h-7 w-7" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">
                {uploading
                  ? "Uploading…"
                  : isDragging
                    ? "Drop to upload"
                    : "Drag & drop or click to upload"}
              </h3>
              <p className="mt-1 text-sm text-ink-400">
                PDF, DOCX, PPT, Excel, images and CAD drawings up to 50 MB
              </p>
            </div>
            <button
              type="button"
              disabled={uploading}
              className="btn-primary"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              {uploading ? "Uploading…" : "Browse files"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>
        </Card>
      </motion.div>

      {uploadStatus === "success" && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4" />
          Document uploaded successfully. The AI pipeline is extracting entities and updating the knowledge graph.
        </motion.div>
      )}
      {uploadStatus === "error" && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4" />
          {errorMessage}
        </motion.div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Recent Documents</CardTitle>
            <p className="text-sm text-ink-400">
              {filteredDocs.length} of {documents.length} documents
            </p>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter documents…"
              className="h-9 w-56 rounded-lg border border-white/10 bg-white/[0.03] pl-9 pr-3 text-sm text-white placeholder:text-ink-500 focus:border-accent-500/40 focus:outline-none"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-white/5">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.02] text-left text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Document</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Size</th>
                  <th className="px-4 py-3 font-medium">Uploaded</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredDocs.map((doc, i) => (
                  <motion.tr
                    key={doc.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-ink-300">
                          <FileText className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-white">{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-400">{doc.type}</td>
                    <td className="px-4 py-3 text-ink-400 tabular-nums">{doc.size}</td>
                    <td className="px-4 py-3 text-ink-400">{doc.date}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={statusVariant[doc.status]}>
                        {doc.status}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {doc.url && (
                          <a 
                            href={doc.url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-accent-400 hover:text-accent-300 text-xs font-semibold px-2 py-1 rounded bg-accent-500/10 hover:bg-accent-500/20 transition"
                          >
                            View
                          </a>
                        )}
                        <button 
                          onClick={() => deleteDocument(doc.id)} 
                          className="text-rose-400 hover:text-rose-300 text-xs font-semibold px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {filteredDocs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-ink-500">
                      No documents match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
