import { useState, useMemo } from 'react';
import { Search, ThumbsUp, ThumbsDown, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import SentimentBadge from '../components/SentimentBadge';
import SentimentGauge from '../components/SentimentGauge';
import DataTable from '../components/DataTable';
import { SentimentPieChart, AspectBarChart } from '../components/Charts';

export default function SingleAnalysisPage() {
  const { email } = useAuth();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      toast.error('Please enter review text to analyze');
      return;
    }
    setLoading(true);
    setFeedbackSent(null);
    try {
      const data = await api.predictSingle(email, text);
      setResult(data);
      toast.success('Analysis complete');
    } catch (err) {
      toast.error(err.message || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (type) => {
    if (!result) return;
    try {
      await api.saveFeedback({
        email,
        sentence: result.sentence,
        aspect: 'OVERALL',
        model_sentiment: result.overall_sentiment,
        model_score: result.overall_score,
        feedback: type,
      });
      setFeedbackSent(type);
      toast.success(
        type === 'LIKE'
          ? 'Thanks! Your feedback was saved.'
          : 'Thanks! This will help improve the model.'
      );
    } catch (err) {
      toast.error(err.message || 'Failed to save feedback');
    }
  };

  const chartData = useMemo(() => {
    if (!result?.aspects) return { bar: [], pie: [] };
    const counts = { Positive: 0, Neutral: 0, Negative: 0 };
    const bar = result.aspects.map((a) => {
      if (counts[a.aspect_sentiment] !== undefined) counts[a.aspect_sentiment]++;
      return {
        aspect: a.aspect,
        score: Number(a.aspect_score) || 0,
        sentiment: a.aspect_sentiment,
      };
    });
    const pie = Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
    return { bar, pie };
  }, [result]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Single Review Analysis
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Extract aspects and measure sentiment polarity for a single customer review
        </p>
      </div>

      {/* Input Card */}
      <form onSubmit={handleAnalyze} className="glass-panel p-6 space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Review text</label>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Example: The camera quality is outstanding and battery life lasts all day, though the charging cable feels a bit fragile."
            className="input-field resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              setText(
                'The display is vibrant and the battery lasts forever, but the speaker volume is disappointing.'
              )
            }
            className="btn-secondary text-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Try sample review
          </button>

          <button type="submit" disabled={loading} className="btn-primary">
            <Search className="w-4 h-4" />
            {loading ? 'Analyzing...' : 'Analyze Sentiment'}
          </button>
        </div>
      </form>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Overall Sentiment + Gauge */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-medium text-slate-400">Overall Sentiment</span>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-3xl font-bold text-white">
                    {result.overall_sentiment}
                  </span>
                  <SentimentBadge sentiment={result.overall_sentiment} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-slate-300">
                <span className="text-xs text-slate-500 block mb-1">Analyzed Sentence</span>
                {result.sentence}
              </div>
            </div>

            <div className="glass-panel p-6 flex flex-col items-center justify-center">
              <span className="text-xs font-medium text-slate-400 mb-1">
                Overall Confidence Score
              </span>
              <SentimentGauge
                score={result.overall_score}
                sentiment={result.overall_sentiment}
              />
            </div>
          </div>

          {/* Aspects Breakdown */}
          {result.aspects && result.aspects.length > 0 && (
            <>
              <div className="glass-panel p-6 space-y-4">
                <h2 className="text-base font-semibold text-white">Aspect Breakdown</h2>
                <DataTable
                  rows={result.aspects}
                  searchable={false}
                  pageSize={20}
                />
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="glass-panel p-6">
                  <AspectBarChart
                    data={chartData.bar}
                    title="Aspect-wise Sentiment Scores"
                  />
                </div>
                <div className="glass-panel p-6">
                  <SentimentPieChart
                    data={chartData.pie}
                    title="Aspect Sentiment Distribution"
                  />
                </div>
              </div>
            </>
          )}

          {/* Feedback Card */}
          <div className="glass-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Was this prediction accurate?
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Your feedback helps calibrate future model updates
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleFeedback('LIKE')}
                className={`btn-secondary ${
                  feedbackSent === 'LIKE'
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : ''
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                Accurate
              </button>
              <button
                type="button"
                onClick={() => handleFeedback('DISLIKE')}
                className={`btn-secondary ${
                  feedbackSent === 'DISLIKE'
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : ''
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
                Inaccurate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
