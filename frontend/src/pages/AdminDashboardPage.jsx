import { useEffect, useState, useMemo } from 'react';
import {
  Users,
  BarChart3,
  Target,
  FolderOpen,
  ScrollText,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { SentimentPieChart, AspectBarChart } from '../components/Charts';

const TABS = [
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'analytics', label: 'Global Analytics', icon: BarChart3 },
  { id: 'corrections', label: 'Active Learning', icon: Target },
  { id: 'datasets', label: 'Dataset Explorer', icon: FolderOpen },
  { id: 'logs', label: 'System Logs', icon: ScrollText },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('users');

  // Users state
  const [users, setUsers] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Analytics state
  const [globalStats, setGlobalStats] = useState(null);

  // Corrections state
  const [corrections, setCorrections] = useState([]);

  // Datasets state
  const [datasets, setDatasets] = useState([]);

  // Logs state
  const [logs, setLogs] = useState([]);
  const [logLimit, setLogLimit] = useState(200);
  const [logSearch, setLogSearch] = useState('');

  const [loading, setLoading] = useState(false);

  const loadTab = async (tab) => {
    setLoading(true);
    try {
      if (tab === 'users') {
        const res = await api.adminGetUsers();
        setUsers(Array.isArray(res) ? res : []);
      } else if (tab === 'analytics') {
        const res = await api.adminGlobalStats();
        setGlobalStats(res);
      } else if (tab === 'corrections') {
        const res = await api.adminAllCorrections();
        setCorrections(Array.isArray(res) ? res : []);
      } else if (tab === 'datasets') {
        const res = await api.adminListDatasets();
        setDatasets(Array.isArray(res) ? res : []);
      } else if (tab === 'logs') {
        const res = await api.getLogsAll(logLimit);
        setLogs(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTab(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.adminDeleteUser(deleteTarget.email);
      toast.success(`User ${deleteTarget.email} deleted`);
      setUsers((prev) => prev.filter((u) => u.email !== deleteTarget.email));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const analyticsCharts = useMemo(() => {
    const recs = globalStats?.records || [];
    const sentCounts = { Positive: 0, Neutral: 0, Negative: 0 };
    const aspectCounts = {};

    recs.forEach((r) => {
      if (sentCounts[r.sentiment] !== undefined) sentCounts[r.sentiment]++;
      if (r.aspect) {
        aspectCounts[r.aspect] = (aspectCounts[r.aspect] || 0) + 1;
      }
    });

    const pie = Object.entries(sentCounts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));

    const bar = Object.entries(aspectCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([aspect, count]) => ({ aspect, count }));

    return { pie, bar };
  }, [globalStats]);

  const filteredLogs = useMemo(() => {
    if (!logSearch.trim()) return logs;
    const q = logSearch.toLowerCase();
    return logs.filter((row) =>
      Object.values(row).some(
        (v) => v !== null && v !== undefined && String(v).toLowerCase().includes(q)
      )
    );
  }, [logs, logSearch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Admin Control Panel
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Platform administration, global analytics, datasets, and system logs
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadTab(activeTab)}
          className="btn-secondary self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 p-1.5 glass-panel">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'users' && (
        <div className="glass-panel p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Registered Users ({users.length})
          </h2>
          <DataTable
            rows={users}
            searchPlaceholder="Search users by email or name..."
            renderActions={(row) => (
              <button
                type="button"
                onClick={() => setDeleteTarget(row)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/15 border border-rose-500/20 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            )}
          />
        </div>
      )}

      {activeTab === 'analytics' && globalStats && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="glass-panel p-5">
              <span className="text-xs text-slate-400">Total Users</span>
              <div className="text-2xl font-bold text-white mt-1 tabular-nums">
                {globalStats.total_users ?? 0}
              </div>
            </div>
            <div className="glass-panel p-5">
              <span className="text-xs text-slate-400">Total Predictions</span>
              <div className="text-2xl font-bold text-indigo-400 mt-1 tabular-nums">
                {globalStats.total_predictions ?? 0}
              </div>
            </div>
            <div className="glass-panel p-5">
              <span className="text-xs text-slate-400">Active Learning Corrections</span>
              <div className="text-2xl font-bold text-emerald-400 mt-1 tabular-nums">
                {globalStats.total_corrections ?? 0}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6">
              <SentimentPieChart
                data={analyticsCharts.pie}
                title="Overall Sentiment Split"
              />
            </div>
            <div className="glass-panel p-6">
              <AspectBarChart
                data={analyticsCharts.bar}
                xKey="aspect"
                yKey="count"
                sentimentKey={null}
                title="Most Common Aspects"
              />
            </div>
          </div>

          <div className="glass-panel p-6 space-y-4">
            <h2 className="text-base font-semibold text-white">Full Platform Dataset</h2>
            <DataTable
              rows={globalStats.records || []}
              csvFilename="platform_data.csv"
              searchPlaceholder="Search global records..."
            />
          </div>
        </div>
      )}

      {activeTab === 'corrections' && (
        <div className="glass-panel p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Active Learning Corrections ({corrections.length})
          </h2>
          <DataTable
            rows={corrections}
            csvFilename="active_learning_corrections.csv"
            searchPlaceholder="Search corrections..."
          />
        </div>
      )}

      {activeTab === 'datasets' && (
        <div className="glass-panel p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">
            Uploaded Datasets ({datasets.length})
          </h2>
          <DataTable
            rows={datasets}
            searchPlaceholder="Search by user or filename..."
          />
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">
                    Max records
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={1000}
                    value={logLimit}
                    onChange={(e) => setLogLimit(Number(e.target.value) || 200)}
                    className="input-field py-2 w-28"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => loadTab('logs')}
                  className="btn-secondary py-2"
                >
                  Apply Limit
                </button>
              </div>

              <div className="w-full sm:w-72">
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Search email, route, action..."
                  className="input-field py-2"
                />
              </div>
            </div>

            <DataTable
              rows={filteredLogs}
              searchable={false}
              csvFilename="system_logs.csv"
              emptyMessage="No log records found."
            />
          </div>

          {filteredLogs.length > 0 && (
            <div className="glass-panel p-6 space-y-4">
              <h3 className="text-base font-semibold text-white">
                Recent Log Activity Timeline (Latest 40)
              </h3>
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {filteredLogs.slice(0, 40).map((row, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white/[0.03] border-l-4 border-l-indigo-500 border border-white/[0.06] text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {row.action || 'EVENT'}
                      </span>
                      <span className="font-mono text-slate-400">{row.timestamp}</span>
                    </div>
                    <div className="text-slate-300">
                      <span className="text-slate-500">User:</span> {row.email || '—'} •{' '}
                      <span className="text-slate-500">Route:</span>{' '}
                      <code className="font-mono text-indigo-300">{row.route || '—'}</code>
                    </div>
                    {row.message && <div className="text-slate-300">{row.message}</div>}
                    {row.payload && (
                      <div className="font-mono text-[11px] text-slate-400 bg-black/30 rounded-lg px-2.5 py-1.5 mt-1 break-all">
                        {row.payload}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete user account"
        description={`Are you sure you want to permanently remove ${deleteTarget?.email}?`}
        confirmLabel="Delete User"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteUser}
      />
    </div>
  );
}
