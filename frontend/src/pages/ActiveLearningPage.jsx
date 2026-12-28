import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Check, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';
import SentimentBadge from '../components/SentimentBadge';

const SENTIMENTS = ['Positive', 'Neutral', 'Negative'];

export default function ActiveLearningPage() {
  const { email } = useAuth();
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [search, setSearch] = useState('');
  const [corrections, setCorrections] = useState({});
  const [savingIdx, setSavingIdx] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await api.getActiveLearning(email);
        if (!active) return;
        setPredictions(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load predictions');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [email]);

  const filtered = useMemo(() => {
    if (!search.trim()) return predictions;
    const q = search.toLowerCase();
    return predictions.filter(
      (r) =>
        (r.sentence || '').toLowerCase().includes(q) ||
        (r.aspect || '').toLowerCase().includes(q)
    );
  }, [predictions, search]);

  const handleSave = async (row, idx) => {
    const corrected = corrections[idx] || row.aspect_sentiment || row.overall_sentiment;
    setSavingIdx(idx);
    try {
      await api.saveCorrection({
        email,
        sentence: row.sentence,
        aspect: row.aspect,
        original_sentiment: row.aspect_sentiment,
        original_score: row.aspect_score,
        corrected_sentiment: corrected,
      });
      toast.success(`Correction saved for "${row.aspect}"`);
    } catch (err) {
      toast.error(err.message || 'Failed to save correction');
    } finally {
      setSavingIdx(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 w-56 bg-white/5 rounded-xl" />
        <div className="h-64 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Active Learning
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Review model predictions and submit corrected aspect labels to improve future accuracy
        </p>
      </div>

      {predictions.length === 0 ? (
        <div className="glass-panel p-10 text-center space-y-3">
          <Sparkles className="w-10 h-10 text-indigo-400 mx-auto opacity-80" />
          <h3 className="text-base font-semibold text-white">No predictions found</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Run a Single Review or Batch Analysis first to populate predictions for active learning.
          </p>
          <div className="pt-2">
            <Link to="/single" className="btn-primary">
              Analyze a Review
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="glass-panel p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Model Predictions Overview</h2>
            <DataTable
              rows={predictions}
              searchPlaceholder="Filter predictions..."
              pageSize={8}
            />
          </div>

          <div className="glass-panel p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">Correct Predictions</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Showing {filtered.length} of {predictions.length} predictions
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search sentence or aspect..."
                  className="input-field pl-10 py-2"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-400">
                No predictions match "{search}".
              </div>
            ) : (
              <div className="grid gap-4">
                {filtered.slice(0, 30).map((row, idx) => {
                  const defaultVal = row.aspect_sentiment || row.overall_sentiment || 'Neutral';
                  const currentVal = corrections[idx] ?? defaultVal;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        <p className="text-sm text-slate-200 leading-relaxed">
                          "{row.sentence}"
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span>
                            Aspect:{' '}
                            <span className="font-semibold text-indigo-300">{row.aspect}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            Predicted: <SentimentBadge sentiment={row.aspect_sentiment} />
                            <span className="tabular-nums">
                              ({((Number(row.aspect_score) || 0) * 100).toFixed(1)}%)
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            Overall: <SentimentBadge sentiment={row.overall_sentiment} />
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <select
                          value={currentVal}
                          onChange={(e) =>
                            setCorrections((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          className="input-field py-2 w-36"
                        >
                          {SENTIMENTS.map((s) => (
                            <option key={s} value={s} className="bg-slate-900">
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={savingIdx === idx}
                          onClick={() => handleSave(row, idx)}
                          className="btn-primary py-2"
                        >
                          <Check className="w-4 h-4" />
                          {savingIdx === idx ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
