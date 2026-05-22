import React from 'react';
import { Calendar, Clock, Trash2, ExternalLink, MessageSquare, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const SummaryCard = ({ summary, onOpen, onDelete }) => {
  const {
    _id,
    title,
    summaryType,
    summaryText,
    keywords = [],
    sentiment = {},
    readingTime = {},
    createdAt,
  } = summary;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getSentimentColor = (label) => {
    switch (label) {
      case 'Positive':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'Negative':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20';
      default:
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
    }
  };

  const getTypeLabel = (type) => {
    const mapping = {
      short: 'Short Summary',
      detailed: 'Detailed Summary',
      bullets: 'Key Highlights',
      executive: 'Executive Summary',
      academic: 'Academic Research',
      meeting: 'Meeting Notes',
    };
    return mapping[type] || 'Summary';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-md hover:shadow-lg transition-all dark:border-slate-800/40 dark:bg-dark-900/40 hover:dark:border-slate-800"
    >
      <div>
        {/* Header Tags */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary-600 dark:bg-primary-950/30 dark:text-primary-400 border border-primary-500/10">
            {getTypeLabel(summaryType)}
          </span>
          <span className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${getSentimentColor(sentiment.label)}`}>
            {sentiment.label}
          </span>
        </div>

        {/* Title */}
        <h3 className="mb-2 text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2">
          {title}
        </h3>

        {/* Preview Summary */}
        <p className="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-3">
          {summaryText.replace(/[-*#]/g, '')}
        </p>

        {/* Keywords */}
        {keywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {keywords.slice(0, 3).map((kw, index) => (
              <span
                key={index}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-dark-850 dark:text-slate-400 border border-slate-200/20"
              >
                #{kw}
              </span>
            ))}
            {keywords.length > 3 && (
              <span className="text-[10px] font-semibold text-slate-400 self-center">
                +{keywords.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Metrics & Actions */}
      <div className="border-t border-slate-100 pt-3 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs font-medium text-slate-400 dark:text-slate-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(createdAt)}
          </span>
          <span className="flex items-center gap-1 text-indigo-500 dark:text-indigo-400 font-semibold" title="Reading time saved">
            <Clock className="h-3.5 w-3.5" />
            {readingTime.reduction}% saved
          </span>
        </div>

        <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onOpen(_id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-dark-800 dark:text-slate-300 dark:hover:bg-dark-700"
            title="Open Interactive view"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(_id);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-colors hover:bg-red-100 dark:border-red-950/20 dark:bg-red-950/15 dark:text-red-400 dark:hover:bg-red-950/30"
            title="Delete Summary"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default SummaryCard;
