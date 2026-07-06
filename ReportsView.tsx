/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  FileSpreadsheet, Upload, Download, CheckCircle, AlertCircle, 
  Settings, Loader2, FileDown, Eye, RefreshCw
} from 'lucide-react';

interface ReportsViewProps {
  onUploadCsv: (filename: string, content: string) => Promise<any>;
}

export default function ReportsView({ onUploadCsv }: ReportsViewProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadReport, setUploadReport] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setErrorMsg('Invalid file format. Only CSV files are supported for Google Cloud Storage.');
      setSelectedFile(null);
      return;
    }
    setErrorMsg('');
    setSelectedFile(file);
  };

  // Upload to GCS and Spark Trigger
  const handleUploadSubmit = async () => {
    if (!selectedFile) return;
    setIsUploading(true);
    setUploadReport(null);
    setErrorMsg('');

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        try {
          const report = await onUploadCsv(selectedFile.name, content);
          setUploadReport(report);
          setSelectedFile(null);
        } catch (err: any) {
          setErrorMsg(err.message || 'ETL Pipeline execution failed.');
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsText(selectedFile);
    } catch (err: any) {
      setErrorMsg('Failed to read local CSV file.');
      setIsUploading(false);
    }
  };

  // Download simulation files
  const downloadReportType = (type: 'pdf' | 'excel' | 'csv') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    if (type === 'csv') {
      content = "Product ID,Product Name,Category,Suggested Reorder Qty,Reason\nPROD-1002,Whole Grass-Fed Milk,Dairy,80,Low stock on shelf during high demand forecast\nPROD-1014,Cold Brew Coffee,Beverages,45,Lead time requires early reorder";
      filename = "reorder_recommendation_report.csv";
      mimeType = "text/csv";
    } else if (type === 'excel') {
      // Excel-friendly tab-separated values
      content = "Product ID\tProduct Name\tCategory\tSuggested Reorder Qty\tReason\nPROD-1002\tWhole Grass-Fed Milk\tDairy\t80\tLow stock on shelf during high demand forecast\nPROD-1014\tCold Brew Coffee\tBeverages\t45\tLead time requires early reorder";
      filename = "reorder_recommendation_report.xls";
      mimeType = "application/vnd.ms-excel";
    } else {
      // PDF print preview simulation
      window.print();
      return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="reports-view-container" className="space-y-8 animate-in fade-in duration-300">
      
      {/* Title */}
      <div>
        <h3 className="font-sans font-bold text-2xl text-slate-900 tracking-tight">ETL Pipelines & Reporting Hub</h3>
        <p className="text-xs text-slate-500 mt-0.5">Upload sales and supplier files to GCS and run Spark cluster jobs, or download logs.</p>
      </div>

      {/* Grid of upload and exports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Upload Column (Drag and Drop) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h4 className="font-sans font-bold text-base text-slate-800">CSV Storage Ingestion</h4>
            <p className="text-[10px] text-slate-400 font-mono">Upload to gs://smartmart_ingestion_bucket/ raw folder</p>
          </div>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
              dragActive ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-200 hover:border-emerald-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className={`w-10 h-10 ${dragActive ? 'text-emerald-500' : 'text-slate-400 animate-bounce'}`} />
            <p className="text-xs font-semibold text-slate-700">Drag & drop your CSV file here or <span className="text-emerald-600">browse</span></p>
            <p className="text-[10px] text-slate-400 font-mono">Accepts: sales.csv, inventory.csv, supplier.csv</p>
          </div>

          {selectedFile && (
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
                <span className="text-xs font-mono font-bold text-slate-700">{selectedFile.name}</span>
              </div>
              <button
                onClick={handleUploadSubmit}
                disabled={isUploading}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer"
              >
                {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>Trigger PySpark ETL</span>
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ETL Ingestion Report */}
          {uploadReport && (
            <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-2xl space-y-3">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>ETL Pipeline Execution Successful</span>
              </div>
              <div className="text-[10px] font-mono text-slate-600 space-y-1">
                <p>📍 GCS Storage: {uploadReport.uploadReport?.gcsPath}</p>
                <p>📋 Spark Job Code: {uploadReport.sparkReport?.jobStatus}</p>
                <p>🧹 Cleanse: Duplicates Removed: {uploadReport.sparkReport?.report?.cleansed?.duplicatesRemoved}</p>
                <p>⚡ Schema Synced: Google BigQuery table updated</p>
              </div>
            </div>
          )}
        </div>

        {/* Downloads / Exports Column */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h4 className="font-sans font-bold text-base text-slate-800">Export Business Reports</h4>
            <p className="text-[10px] text-slate-400 font-mono">Download standard compliance formats for accounting and operations</p>
          </div>

          <div className="space-y-4">
            
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 text-emerald-400 rounded-lg">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-slate-800">Reorder Recommendations (CSV)</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5">Calculated stock shortages and lead times</p>
                </div>
              </div>
              <button
                onClick={() => downloadReportType('csv')}
                className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 text-emerald-400 rounded-lg">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-slate-800">Tab-Separated Ledger (Excel XLS)</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5">Spreadsheet compatible matrix with cost comparisons</p>
                </div>
              </div>
              <button
                onClick={() => downloadReportType('excel')}
                className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-slate-900 text-emerald-400 rounded-lg">
                  <FileDown className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-slate-800">Fulfillment Audit Summary (PDF)</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5">Launches print view to save or export PDF</p>
                </div>
              </div>
              <button
                onClick={() => downloadReportType('pdf')}
                className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
