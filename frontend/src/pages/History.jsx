import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, History, HelpCircle, RefreshCw } from 'lucide-react';
import { summaryAPI } from '../services/api';
import SummaryCard from '../components/SummaryCard';
import toast from 'react-hot-toast';

const HistoryPage = () => {
  const navigate = useNavigate();
  const [summaries, setSummaries] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [filterType]); // refetch when filter toggled

  const fetchHistory = async (searchQuery = search) => {
    setLoading(true);
    try {
      const res = await summaryAPI.getSummaries(searchQuery, filterType);
      setSummaries(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load summary history.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleClearSearch = () => {
    setSearch('');
    fetchHistory('');
  };

  const handleDeleteSummary = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this summary and its chat logs?');
    if (!confirmDelete) return;

    try {
      await summaryAPI.deleteSummary(id);
      toast.success('Summary deleted successfully');
      // Update local state
      setSummaries((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete summary.');
    }
  };

  const handleOpenSummary = (id) => {
    // Redirect to Dashboard and load the selected summary ID
    navigate('/', { state: { openedSummaryId: id } });
  };

  const filterOptions = [
    { value: '', label: 'All Styles' },
    { value: 'short', label: 'Short' },
    { value: 'detailed', label: 'Detailed' },
    { value: 'bullets', label: 'Highlights' },
    { value: 'executive', label: 'Executive' },
    { value: 'academic', label: 'Academic' },
    { value: 'meeting', label: 'Meeting Notes' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 glow-bg">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Summary Archive
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-semibold">
          Review, query, and search through your previously summarized files and articles.
        </p>
      </div>

      {/* Control Panel (Search & Filters) */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/40 dark:bg-dark-900/60">
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative flex items-center">
          <Search className="absolute left-4 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search keywords, titles, content..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-2.5 pl-12 pr-4 text-xs outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
          />
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-4 text-xs font-bold text-slate-400 hover:text-slate-650"
            >
              Clear
            </button>
          )}
        </form>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <Filter className="h-4.5 w-4.5 text-slate-400 shrink-0" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold outline-none transition-all focus:border-primary-500 dark:border-slate-800 dark:bg-dark-955 dark:text-white"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => fetchHistory()}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-250 hover:bg-slate-100 dark:border-slate-800 dark:bg-dark-800 dark:hover:bg-dark-750 transition-colors"
            title="Refresh history list"
          >
            <RefreshCw className="h-4 w-4 text-slate-500 dark:text-slate-350" />
          </button>
        </div>
      </div>

      {/* Grid container */}
      {loading ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center text-slate-400">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary-500 border-t-transparent mb-2"></div>
          <p className="text-sm font-semibold">Loading documents archive...</p>
        </div>
      ) : summaries.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center text-center p-8 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800/80 bg-white/40 dark:bg-dark-900/10">
          <div className="mb-4 rounded-full bg-slate-100 p-4 dark:bg-dark-900 text-slate-400 dark:text-slate-500">
            <History className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No summaries found</h3>
          <p className="mt-1.5 max-w-sm text-xs text-slate-450 dark:text-slate-500 font-semibold leading-relaxed">
            {search || filterType
              ? "We couldn't find any documents matching your active search filters."
              : "Generate your first summary on the dashboard to start saving documents in your history archive."}
          </p>
          {(search || filterType) && (
            <button
              onClick={() => {
                setSearch('');
                setFilterType('');
              }}
              className="mt-4 rounded-xl bg-primary-50 border border-primary-500/10 px-4 py-2 text-xs font-bold text-primary-600 dark:bg-primary-950/20 dark:text-primary-400"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {summaries.map((item) => (
            <SummaryCard
              key={item._id}
              summary={item}
              onOpen={handleOpenSummary}
              onDelete={handleDeleteSummary}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
