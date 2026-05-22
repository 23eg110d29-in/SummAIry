import React, { useState } from 'react';
import { Type, Link2, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const TextInput = ({ onSubmit, isLoading }) => {
  const [activeTab, setActiveTab] = useState('text');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [summaryType, setSummaryType] = useState('detailed');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'text') {
      if (content.trim().length < 50) {
        toast.error('Please enter at least 50 characters of text to summarize.');
        return;
      }
      onSubmit({ inputType: 'text', content, summaryType });
    } else {
      if (!url.trim().startsWith('http://') && !url.trim().startsWith('https://')) {
        toast.error('Please enter a valid website URL starting with http:// or https://');
        return;
      }
      onSubmit({ inputType: 'url', url: url.trim(), summaryType });
    }
  };

  const tabs = [
    { id: 'text', label: 'Paste Text', icon: Type },
    { id: 'url', label: 'Website URL', icon: Link2 },
  ];

  const summaryTypes = [
    { value: 'short', label: 'Short (2-3 sentences)' },
    { value: 'detailed', label: 'Detailed (Multi-paragraph)' },
    { value: 'bullets', label: 'Key Highlights (Bullets)' },
    { value: 'executive', label: 'Executive (Business)' },
    { value: 'academic', label: 'Academic (Research)' },
    { value: 'meeting', label: 'Meeting Notes (Action)' },
  ];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800/50 dark:bg-dark-900/60">
      {/* Tabs */}
      <div className="mb-6 flex border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <div className="flex gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 pb-2 text-sm font-semibold border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600 dark:border-primary-400 dark:text-primary-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {activeTab === 'text' ? (
          <div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your long-form article, essay, document text, or general ideas here (minimum 50 characters)..."
              rows={8}
              disabled={isLoading}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500 dark:focus:bg-dark-900"
            ></textarea>
            <div className="mt-1 text-right text-xs text-slate-400 dark:text-slate-500 font-semibold">
              Characters: {content.length}
            </div>
          </div>
        ) : (
          <div>
            <div className="relative flex items-center">
              <Link2 className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/blog-post-article"
                disabled={isLoading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500 dark:focus:bg-dark-900"
              />
            </div>
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
              We scrape clean article body content and remove menus, header bars, and sidebar ads.
            </p>
          </div>
        )}

        {/* Summary Selection & Submit */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between pt-2">
          <div className="flex-1 max-w-xs">
            <label className="block mb-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Output Style
            </label>
            <select
              value={summaryType}
              onChange={(e) => setSummaryType(e.target.value)}
              disabled={isLoading}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none transition-all focus:border-primary-500 dark:border-slate-800 dark:bg-dark-950 dark:text-white"
            >
              {summaryTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading || (activeTab === 'text' ? !content.trim() : !url.trim())}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-primary-500/20 hover:from-primary-700 hover:to-indigo-600 hover:shadow-lg focus:outline-none disabled:opacity-40 disabled:pointer-events-none transition-all self-end md:self-auto"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5" />
                Summarize Now
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TextInput;
