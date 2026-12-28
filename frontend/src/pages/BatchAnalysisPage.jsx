import { useState, useMemo } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Upload, Play, FileSpreadsheet, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';
import { SentimentPieChart, AspectBarChart } from '../components/Charts';

export default function BatchAnalysisPage() {
  const { email } = useAuth();
  const [file, setFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState('');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);

  const parseFile = (selectedFile) => {
    if (!selectedFile) return;
    const name = selectedFile.name.toLowerCase();
    setFile(selectedFile);
    setResults(null);

    if (name.endsWith('.csv')) {
      Papa.parse(selectedFile, {
        header: true,
        skipEmptyLines: true,
        preview: 10,
        complete: (parsed) => {
          const cols = parsed.meta.fields || [];
          setColumns(cols);
          setSelectedColumn(cols[0] || '');
          setPreviewRows(parsed.data || []);
        },
        error: (err) => toast.error(`CSV parse error: ${err.message}`),
      });
    } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const wb = XLSX.read(evt.target.result, { type: 'array' });
          const sheetName = wb.SheetNames[0];
          const ws = wb.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json(ws, { defval: '' });
          const cols = json.length > 0 ? Object.keys(json[0]) : [];
          setColumns(cols);
          setSelectedColumn(cols[0] || '');
          setPreviewRows(json.slice(0, 10));
        } catch (err) {
          toast.error(`Excel parse error: ${err.message}`);
        }
      };
      reader.readAsArrayBuffer(selectedFile);
    } else {
      toast.error('Unsupported file format. Upload a .csv or .xlsx file.');
      setFile(null);
    }
  };

  const handleRunBatch = async () => {
    if (!file || !selectedColumn) {
      toast.error('Please upload a file and select the text column');
      return;
    }
    setRunning(true);
    try {
      const res = await api.predictBatch(email, file, selectedColumn);
      setResults(res.results || []);
      toast.success(res.message || 'Batch analysis complete');
    } catch (err) {
      toast.error(err.message || 'Batch processing failed');
    } finally {
      setRunning(false);
    }
  };

  const charts = useMemo(() => {
    if (!results || results.length === 0) return { pie: [], bar: [] };
    const counts = { Positive: 0, Neutral: 0, Negative: 0 };
    const aspectScores = {};

    results.forEach((r) => {
      const s = r['Aspect Sentiment'];
      if (counts[s] !== undefined) counts[s]++;
      const asp = r['Aspect'];
      const sc = Number(r['Aspect Score']) || 0;
      if (asp) {
        if (!aspectScores[asp]) aspectScores[asp] = { sum: 0, count: 0, sentiment: s };
        aspectScores[asp].sum += sc;
        aspectScores[asp].count += 1;
      }
    });

    const pie = Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));

    const bar = Object.entries(aspectScores)
      .slice(0, 12)
      .map(([aspect, info]) => ({
        aspect,
        score: Number((info.sum / info.count).toFixed(3)),
        sentiment: info.sentiment,
      }));

    return { pie, bar };
  }, [results]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Batch Analysis
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload a CSV or Excel dataset to analyze multiple customer reviews at once
        </p>
      </div>

      {/* Upload Area */}
      <div className="glass-panel p-6 space-y-5">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-indigo-500/50 rounded-2xl p-8 cursor-pointer transition-colors bg-white/[0.02]">
          <Upload className="w-8 h-8 text-indigo-400 mb-3" />
          <span className="text-sm font-semibold text-white">
            {file ? file.name : 'Click to upload CSV or Excel file'}
          </span>
          <span className="text-xs text-slate-400 mt-1">
            Supports .csv, .xlsx, .xls
          </span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => parseFile(e.target.files?.[0])}
          />
        </label>

        {file && (
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2 border-t border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/15 text-indigo-300">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-medium text-white">{file.name}</div>
                <div className="text-xs text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB • {columns.length} columns detected
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPreviewRows([]);
                  setColumns([]);
                  setSelectedColumn('');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                aria-label="Clear file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">
                  Text column
                </label>
                <select
                  value={selectedColumn}
                  onChange={(e) => setSelectedColumn(e.target.value)}
                  className="input-field py-2 min-w-[180px]"
                >
                  {columns.map((col) => (
                    <option key={col} value={col} className="bg-slate-900">
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={running || !selectedColumn}
                onClick={handleRunBatch}
                className="btn-primary"
              >
                <Play className="w-4 h-4" />
                {running ? 'Processing Batch...' : 'Run Batch Analysis'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* File Preview */}
      {previewRows.length > 0 && !results && (
        <div className="glass-panel p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Dataset Preview (First 10 Rows)
          </h2>
          <DataTable rows={previewRows} searchable={false} pageSize={10} />
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6">
              <SentimentPieChart
                data={charts.pie}
                title="Aspect Sentiment Distribution"
              />
            </div>
            <div className="glass-panel p-6">
              <AspectBarChart
                data={charts.bar}
                title="Average Aspect Score Breakdown"
              />
            </div>
          </div>

          <div className="glass-panel p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Batch Results</h2>
            <DataTable
              rows={results}
              csvFilename="batch_results.csv"
              searchPlaceholder="Filter batch results..."
            />
          </div>
        </div>
      )}
    </div>
  );
}
