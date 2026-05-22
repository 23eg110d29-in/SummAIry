import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { BarChart2, ShieldAlert, Sparkles, TrendingDown, Clock, Activity, Heart } from 'lucide-react';
import { summaryAPI } from '../services/api';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await summaryAPI.getAnalytics();
      setData(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load analytics. Make sure you have summaries in history.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center text-slate-400">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary-500 border-t-transparent mb-2"></div>
        <p className="text-sm font-semibold">Generating analytics graphs...</p>
      </div>
    );
  }

  // Fallback default state if no summaries exist
  const totalSummaries = data?.totalSummaries || 0;
  const timeSaved = data?.timeSavedMinutes || 0;
  const avgReduction = data?.avgReductionPercentage || 0;

  const typeData = data?.typeDistribution?.map((item) => ({
    name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    count: item.count,
  })) || [];

  const sentimentData = data?.sentimentDistribution
    ?.filter((item) => item._id)
    ?.map((item) => ({
      name: item._id,
      value: item.count,
    })) || [];

  const activityData = data?.activityTimeline?.map((item) => ({
    date: new Date(item._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count: item.count,
  })) || [];

  const SENTIMENT_COLORS = {
    Positive: '#10b981', // Emerald
    Neutral: '#f59e0b',  // Amber
    Negative: '#f43f5e', // Rose
  };

  const COLORS = ['#6366f1', '#4f46e5', '#818cf8', '#a5b4fc', '#c7d2fe'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 glow-bg">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Performance Analytics
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-semibold">
          Gain insights into reading optimization speeds, summary preferences, and document distributions.
        </p>
      </div>

      {totalSummaries === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center text-center p-8 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800/80 bg-white/40 dark:bg-dark-900/10">
          <div className="mb-4 rounded-full bg-slate-100 p-4 dark:bg-dark-900 text-slate-400 dark:text-slate-500">
            <BarChart2 className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No telemetry data</h3>
          <p className="mt-1.5 max-w-xs text-xs text-slate-450 dark:text-slate-500 font-semibold leading-relaxed">
            Generate and save text summaries first to feed visual charts.
          </p>
        </div>
      ) : (
        <>
          {/* Stats Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Summaries Created
                </span>
                <div className="rounded-xl bg-primary-50 p-2 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">
                {totalSummaries}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                Total documents analyzed
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Reading Time Saved
                </span>
                <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
              <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">
                {timeSaved} <span className="text-lg font-bold">mins</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                Calculated from 200 WPM speed
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Avg Reduction Size
                </span>
                <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                  <TrendingDown className="h-5 w-5" />
                </div>
              </div>
              <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white">
                {avgReduction}%
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                Average compression ratio
              </p>
            </div>
          </div>

          {/* Graphs Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Graph: Activity Timeline */}
            <div className="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-6">
                Summarization Output Timeline
              </h3>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Graph: Sentiment Pie Chart */}
            <div className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4">
                  Tone Breakdown
                </h3>
                <div className="h-[200px] w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {sentimentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={SENTIMENT_COLORS[entry.name] || COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: 'none',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Legends */}
              <div className="flex justify-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {sentimentData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: SENTIMENT_COLORS[entry.name] }}
                    ></span>
                    {entry.name} ({entry.value})
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Graph: Preferences Bar Chart */}
            <div className="lg:col-span-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-6">
                Preferred Summary Formats
              </h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={typeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
