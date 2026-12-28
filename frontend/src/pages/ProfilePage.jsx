import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Save, BarChart3, MessageSquareText, Smile, Meh, Frown } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';
import { SentimentPieChart, AspectBarChart } from '../components/Charts';

export default function ProfilePage() {
  const { email } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState(0);
  const [bio, setBio] = useState('');

  const [stats, setStats] = useState({ total_records: 0, records: [] });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [profileRes, statsRes] = await Promise.all([
          api.getProfile(email),
          api.getUserStats(email),
        ]);
        if (!active) return;
        if (profileRes && !profileRes.detail) {
          setFullName(profileRes.full_name || '');
          setAge(profileRes.age ?? 0);
          setBio(profileRes.bio || '');
        }
        setStats(statsRes || { total_records: 0, records: [] });
      } catch (err) {
        if (active) toast.error(err.message || 'Failed to load profile');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [email]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({
        email,
        full_name: fullName,
        age: Number(age) || 0,
        bio,
      });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const records = stats.records || [];

  const summary = useMemo(() => {
    let pos = 0;
    let neu = 0;
    let neg = 0;
    const aspectDist = { Positive: 0, Neutral: 0, Negative: 0 };
    const aspectScores = {};

    records.forEach((r) => {
      const ov = r['Overall Sentiment'];
      if (ov === 'Positive') pos++;
      else if (ov === 'Neutral') neu++;
      else if (ov === 'Negative') neg++;

      const as = r['Aspect Sentiment'];
      if (aspectDist[as] !== undefined) aspectDist[as]++;

      const asp = r['Aspect'];
      const sc = Number(r['Aspect Score']) || 0;
      if (asp) {
        if (!aspectScores[asp]) aspectScores[asp] = { sum: 0, count: 0, sentiment: as };
        aspectScores[asp].sum += sc;
        aspectScores[asp].count += 1;
      }
    });

    const pieData = Object.entries(aspectDist)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));

    const barData = Object.entries(aspectScores)
      .slice(0, 12)
      .map(([aspect, info]) => ({
        aspect,
        score: Number((info.sum / info.count).toFixed(3)),
        sentiment: info.sentiment,
      }));

    return { pos, neu, neg, pieData, barData };
  }, [records]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-56 bg-white/5 rounded-xl" />
        <div className="h-56 bg-white/5 rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white/5 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Profile & Analytics
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your account details and inspect your sentiment analysis history
        </p>
      </div>

      {/* Account Information */}
      <form onSubmit={handleSave} className="glass-panel p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div>
            <h2 className="text-base font-semibold text-white">Account Information</h2>
            <p className="text-xs text-slate-400 mt-0.5">{email}</p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Full name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="input-field"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Age</label>
            <input
              type="number"
              min="0"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself..."
            className="input-field resize-none"
          />
        </div>
      </form>

      {/* Analytics Dashboard */}
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-white">Analytics Dashboard</h2>
          <p className="text-sm text-slate-400 mt-0.5">Your personal aspect-sentiment overview</p>
        </div>

        {stats.total_records === 0 ? (
          <div className="glass-panel p-10 text-center space-y-3">
            <BarChart3 className="w-10 h-10 text-indigo-400 mx-auto opacity-80" />
            <h3 className="text-base font-semibold text-white">No sentiment analysis yet</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Run a single review or upload a batch dataset to populate your analytics dashboard.
            </p>
            <div className="pt-2">
              <Link to="/single" className="btn-primary">
                Analyze a Review
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Total Aspect Records</span>
                  <MessageSquareText className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-2xl font-bold text-white mt-2 tabular-nums">
                  {stats.total_records}
                </div>
              </div>

              <div className="glass-panel p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Positive</span>
                  <Smile className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-emerald-400 mt-2 tabular-nums">
                  {summary.pos}
                </div>
              </div>

              <div className="glass-panel p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Neutral</span>
                  <Meh className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-amber-400 mt-2 tabular-nums">
                  {summary.neu}
                </div>
              </div>

              <div className="glass-panel p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Negative</span>
                  <Frown className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-2xl font-bold text-rose-400 mt-2 tabular-nums">
                  {summary.neg}
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="glass-panel p-6">
                <SentimentPieChart
                  data={summary.pieData}
                  title="Aspect Sentiment Distribution"
                />
              </div>
              <div className="glass-panel p-6">
                <AspectBarChart
                  data={summary.barData}
                  title="Average Aspect Score Breakdown"
                />
              </div>
            </div>

            {/* Recent Analysis Table */}
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-base font-semibold text-white">Recent Analysis</h3>
              <DataTable
                rows={records}
                csvFilename="sentiment_records.csv"
                searchPlaceholder="Filter by sentence, aspect, or sentiment..."
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
