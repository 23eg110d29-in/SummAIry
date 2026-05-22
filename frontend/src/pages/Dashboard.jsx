import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TextInput from '../components/TextInput';
import UploadBox from '../components/UploadBox';
import ChatPanel from '../components/ChatPanel';
import Loader from '../components/Loader';
import { summaryAPI, getApiErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Upload,
  Sparkles,
  TrendingDown,
  Smile,
  AlertCircle,
  Tag,
  CheckSquare,
  ListTodo,
  ExternalLink,
  ChevronRight,
  BookOpen
} from 'lucide-react';

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeInputTab, setActiveInputTab] = useState('text'); // 'text' (includes URL), 'file'
  const [activeSummary, setActiveSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('AI is processing your content...');
  const [typeLoading, setTypeLoading] = useState(false);

  // Check router state for document transfers
  useEffect(() => {
    const checkRedirectSummary = async () => {
      const redirectId = location.state?.openedSummaryId;
      if (redirectId) {
        setLoading(true);
        try {
          const res = await summaryAPI.getSummaryById(redirectId);
          setActiveSummary(res.data);
          // Clear router state to prevent repeat triggers on page re-renders
          navigate(location.pathname, { replace: true, state: {} });
        } catch (err) {
          console.error(err);
          toast.error('Failed to load selected summary.');
        } finally {
          setLoading(false);
        }
      }
    };
    checkRedirectSummary();
  }, [location.state]);

  const handleSummarizeSubmit = async (payload) => {
    const likelyLarge =
      payload.inputType === 'url' ||
      payload.inputType === 'file' ||
      (payload.content && payload.content.length > 2000);

    setLoadingMessage(
      likelyLarge
        ? 'Content too large, optimizing automatically...'
        : 'AI is reading & summarizing your document...'
    );
    setLoading(true);

    try {
      const res = await summaryAPI.createSummary(payload);
      setActiveSummary(res.data);

      if (res.optimization?.optimized) {
        toast.success('Summary ready — large content was optimized automatically.');
      } else {
        toast.success('Summary generated successfully!');
      }
    } catch (err) {
      console.error(err);
      toast.error(getApiErrorMessage(err, 'Failed to generate summary. Please check inputs.'));
    } finally {
      setLoading(false);
      setLoadingMessage('AI is processing your content...');
    }
  };

  const handleTypeChange = async (newType) => {
    if (!activeSummary || activeSummary.summaryType === newType) return;

    setTypeLoading(true);
    try {
      const res = await summaryAPI.changeSummaryType(activeSummary._id, newType);
      setActiveSummary(res.data);
      toast.success(`Swapped to ${newType} view`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to change summary type.');
    } finally {
      setTypeLoading(false);
    }
  };

  const getSentimentIcon = (label) => {
    switch (label) {
      case 'Positive':
        return <Smile className="h-5 w-5 text-emerald-500" />;
      case 'Negative':
        return <AlertCircle className="h-5 w-5 text-rose-500" />;
      default:
        return <Smile className="h-5 w-5 text-amber-500" />;
    }
  };

  const getSentimentBg = (label) => {
    switch (label) {
      case 'Positive':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25';
      case 'Negative':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25';
      default:
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25';
    }
  };

  const summaryFormats = [
    { id: 'short', label: 'Short' },
    { id: 'detailed', label: 'Detailed' },
    { id: 'bullets', label: 'Highlights' },
    { id: 'executive', label: 'Executive' },
    { id: 'academic', label: 'Academic' },
    { id: 'meeting', label: 'Notes' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 glow-bg">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            AI Summarization Engine
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-semibold">
            Instantly turn dense PDFs, blogs, and text walls into structured insights.
          </p>
        </div>
      </div>

      {/* Dynamic Loading Overlay */}
      {loading && <Loader message={loadingMessage} />}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Ingestion or Results */}
        <div className="lg:col-span-8 space-y-6">
          <AnimatePresence mode="wait">
            {!activeSummary ? (
              <motion.div
                key="ingest-box"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Mode Selector */}
                <div className="flex rounded-2xl bg-slate-100 p-1.5 dark:bg-dark-900/80 border border-slate-200/50 dark:border-slate-800/40 w-fit">
                  <button
                    onClick={() => setActiveInputTab('text')}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                      activeInputTab === 'text'
                        ? 'bg-white text-primary-600 shadow-sm dark:bg-dark-850 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <FileText className="h-4.5 w-4.5" />
                    Pasted Text & URLs
                  </button>
                  <button
                    onClick={() => setActiveInputTab('file')}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
                      activeInputTab === 'file'
                        ? 'bg-white text-primary-600 shadow-sm dark:bg-dark-850 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <Upload className="h-4.5 w-4.5" />
                    Document File Upload
                  </button>
                </div>

                {activeInputTab === 'text' ? (
                  <TextInput onSubmit={handleSummarizeSubmit} isLoading={loading} />
                ) : (
                  <UploadBox onSubmit={handleSummarizeSubmit} isLoading={loading} />
                )}
              </motion.div>
            ) : (
              <motion.div
                key="results-box"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Result Title Header */}
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-850 dark:bg-dark-900/60">
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-primary-500 dark:text-primary-400 uppercase tracking-widest">
                      Active Analysis
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 truncate">
                      {activeSummary.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setActiveSummary(null);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-dark-800 dark:text-slate-300 dark:hover:bg-dark-750 transition-colors"
                  >
                    New Document
                  </button>
                </div>

                {/* Summaries view options */}
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800/50 dark:bg-dark-900/60 space-y-6">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Summary Format Layout
                    </span>
                    
                    {/* Format Toggle Bar */}
                    <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-dark-950/60 border border-slate-200/50 dark:border-slate-850">
                      {summaryFormats.map((fmt) => (
                        <button
                          key={fmt.id}
                          onClick={() => handleTypeChange(fmt.id)}
                          disabled={typeLoading}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                            activeSummary.summaryType === fmt.id
                              ? 'bg-white text-primary-600 shadow-sm dark:bg-dark-850 dark:text-white'
                              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                          }`}
                        >
                          {fmt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary Text Render Box */}
                  <div className="relative min-h-[150px] leading-relaxed text-slate-700 dark:text-slate-300 text-sm whitespace-pre-line font-medium">
                    {typeLoading ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-dark-900/70 z-10">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
                      </div>
                    ) : null}
                    
                    {activeSummary.summaryText}
                  </div>
                </div>

                {/* Analytics Meta Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Reading Time stats */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">
                        <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                        Reading Optimization
                      </div>
                      
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                          {activeSummary.readingTime.reduction}%
                        </span>
                        <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                          faster to read
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                        Original content took about <strong className="text-slate-800 dark:text-slate-200">{activeSummary.readingTime.original}m</strong>. This summary saves you <strong className="text-slate-800 dark:text-slate-200">{Math.max(0, activeSummary.readingTime.original - activeSummary.readingTime.summary)}m</strong> of reading.
                      </p>
                    </div>

                    <div className="mt-4 h-2 w-full rounded-full bg-slate-100 dark:bg-dark-950/60 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-indigo-400 rounded-full"
                        style={{ width: `${activeSummary.readingTime.reduction}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Sentiment Score widget */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          <Smile className="h-4.5 w-4.5 text-amber-400" />
                          Tone & Sentiment
                        </span>
                        <span className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${getSentimentBg(activeSummary.sentiment.label)}`}>
                          {activeSummary.sentiment.label}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                          {activeSummary.sentiment.score}/100
                        </span>
                        <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                          positivity index
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                        {activeSummary.sentiment.explanation}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Keywords & Main Topics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Keywords */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                      <Tag className="h-4 w-4 text-indigo-400" />
                      Key Keywords
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeSummary.keywords.map((kw, index) => (
                        <span
                          key={index}
                          className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-dark-850 dark:text-slate-300 border border-slate-200/10"
                        >
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Main Topics */}
                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                      <FileText className="h-4 w-4 text-indigo-400" />
                      Primary Topics
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeSummary.mainTopics.map((topic, index) => (
                        <span
                          key={index}
                          className="rounded-xl bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950/20 dark:text-primary-300 border border-primary-500/10"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actionable Insights checkboard */}
                {activeSummary.actionableInsights && activeSummary.actionableInsights.length > 0 && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800/40 dark:bg-dark-900/60">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <ListTodo className="h-4.5 w-4.5 text-indigo-400" />
                      Actionable Insights & Key Findings
                    </div>
                    <div className="space-y-3">
                      {activeSummary.actionableInsights.map((insight, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            id={`insight-${index}`}
                            className="mt-1 h-4 w-4 rounded border-slate-350 text-primary-600 focus:ring-primary-500"
                          />
                          <label
                            htmlFor={`insight-${index}`}
                            className="text-xs font-semibold text-slate-650 dark:text-slate-350 cursor-pointer select-none leading-relaxed"
                          >
                            {insight}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Q&A Sidebar */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <ChatPanel summaryId={activeSummary?._id} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
