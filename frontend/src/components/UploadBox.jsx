import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, File, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../services/api';

const UploadBox = ({ onSubmit, isLoading }) => {
  const [file, setFile] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [summaryType, setSummaryType] = useState('detailed');
  const [uploadConfig, setUploadConfig] = useState({
    hasUploadSizeLimit: false,
    maxFileSizeBytes: null,
    maxFileSizeMb: null,
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    API.get('/config/public')
      .then((res) => {
        if (res.data?.success && res.data.data) {
          setUploadConfig(res.data.data);
        }
      })
      .catch(() => {
        /* Server enforces limits; UI works without config */
      });
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const allowedExtensions = ['.pdf', '.txt', '.docx'];
    const filename = selectedFile.name.toLowerCase();
    const isAllowed = allowedExtensions.some((ext) => filename.endsWith(ext));

    if (!isAllowed) {
      toast.error('Invalid file type. Only PDF, TXT, and DOCX files are allowed.');
      return;
    }

    if (
      uploadConfig.hasUploadSizeLimit &&
      uploadConfig.maxFileSizeBytes &&
      selectedFile.size > uploadConfig.maxFileSizeBytes
    ) {
      toast.error('File exceeds the maximum upload size allowed by the server.');
      return;
    }

    setFile(selectedFile);
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('inputType', 'file');
    formData.append('summaryType', summaryType);

    onSubmit(formData);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const fileTypeHint = 'Supports PDF, TXT, and DOCX files';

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
      <form onSubmit={handleUploadSubmit} className="space-y-4">
        <div
          onClick={() => !file && fileInputRef.current?.click()}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer ${
            file
              ? 'border-indigo-400/50 bg-indigo-50/20 dark:border-indigo-800/30 dark:bg-indigo-950/5'
              : isDragActive
              ? 'border-primary-500 bg-primary-50/50 dark:border-primary-400 dark:bg-primary-950/15'
              : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-dark-950/40 dark:hover:bg-dark-900/40'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            accept=".pdf,.txt,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            disabled={isLoading}
            className="hidden"
          />

          {file ? (
            <div className="flex flex-col items-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shadow-sm">
                <File className="h-8 w-8" />
              </div>
              <h4 className="max-w-[280px] truncate text-sm font-bold text-slate-800 dark:text-slate-200">
                {file.name}
              </h4>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-1">
                {formatFileSize(file.size)}
              </p>

              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isLoading}
                className="mt-4 flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-100 dark:border-red-950/30 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/35"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove file
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-dark-900 text-slate-500 dark:text-slate-400">
                <UploadCloud className="h-8 w-8" />
              </div>
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Drag and drop your file here
              </h4>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500 font-semibold">
                {fileTypeHint}
              </p>
              <span className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-primary-600 shadow-sm border border-slate-100 dark:border-slate-800 dark:bg-dark-900 dark:text-primary-400">
                Browse Files
              </span>
            </div>
          )}
        </div>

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
            disabled={isLoading || !file}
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
                Upload & Analyze
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadBox;
