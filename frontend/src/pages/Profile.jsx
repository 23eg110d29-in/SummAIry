import React, { useState, useEffect } from 'react';
import { User, Mail, Calendar, Key, AlertTriangle, UserCheck } from 'lucide-react';
import { authAPI, summaryAPI } from '../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      try {
        const [meRes, statsRes] = await Promise.all([
          authAPI.getMe(),
          summaryAPI.getAnalytics(),
        ]);
        const profile = meRes.data;
        setUser(profile);
        localStorage.setItem(
          'user',
          JSON.stringify({
            _id: profile._id,
            name: profile.name,
            email: profile.email,
            createdAt: profile.createdAt,
          })
        );
        setTotalCount(statsRes.data?.totalSummaries || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Active Member';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!user) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center text-slate-400">
        <p className="text-sm font-semibold">Redirecting to session gate...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 glow-bg">
      <div className="glass rounded-3xl p-8 shadow-2xl dark:bg-dark-900/50 border border-slate-200/20 space-y-8">
        
        {/* Profile Card Header */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-200/50 dark:border-slate-800">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-400 text-white shadow-xl shadow-primary-500/20">
            <User className="h-10 w-10" />
          </div>
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {user.name}
              </h2>
              <span className="rounded-lg bg-emerald-500/10 text-emerald-600 px-2 py-0.5 text-[10px] font-bold dark:text-emerald-400 border border-emerald-500/15 flex items-center gap-0.5">
                <UserCheck className="h-3 w-3" /> Verified
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1">
              Member since {formatDate(user.createdAt)}
            </p>
          </div>
        </div>

        {/* User Details Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
              Full Username
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/50 bg-slate-50/50 p-4 dark:border-slate-800/80 dark:bg-dark-950/40">
              <User className="h-5 w-5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-805 dark:text-slate-205">
                {user.name}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">
              Registered Email
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/50 bg-slate-50/50 p-4 dark:border-slate-800/80 dark:bg-dark-950/40">
              <Mail className="h-5 w-5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-805 dark:text-slate-205 truncate">
                {user.email}
              </span>
            </div>
          </div>
        </div>

        {/* Analytics Card metrics */}
        <div className="rounded-3xl bg-slate-100 p-6 dark:bg-dark-950/60 border border-slate-200/30 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950/50 dark:text-primary-400">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Total Runs Telemetry</h4>
              <p className="text-xs text-slate-450 dark:text-slate-500 font-semibold mt-0.5">
                Summaries generated since signup
              </p>
            </div>
          </div>
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white bg-white dark:bg-dark-850 px-5 py-2.5 rounded-2xl border border-slate-200/40 dark:border-slate-800">
            {loading ? '-' : totalCount}
          </span>
        </div>

        {/* Warning card for account safety */}
        <div className="rounded-3xl border border-amber-200/50 bg-amber-50/20 p-5 dark:border-amber-950/25 dark:bg-amber-950/5 flex gap-4">
          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-relaxed">
            <h5 className="font-bold text-slate-850 dark:text-slate-350 mb-1">Developer Notice</h5>
            Your active JWT session token expires in 7 days. Once expired, you will need to sign in again to verify permissions and refresh access headers.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
