import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Sparkles } from 'lucide-react';
import { authAPI, getApiErrorMessage, isAuthSuccess } from '../services/api';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (!isAuthSuccess(res)) {
        toast.error(res?.message || 'Login failed. Please check your credentials.');
        return;
      }

      const profile = res.data || {
        _id: res.user?.id || res.user?._id,
        name: res.user?.name,
        email: res.user?.email,
        token: res.token,
      };
      const token = profile.token || res.token;

      toast.success(`Welcome back, ${profile.name}!`);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({
        name: profile.name,
        email: profile.email,
        _id: profile._id,
      }));

      navigate('/');
    } catch (err) {
      console.error(err);
      const errMsg = getApiErrorMessage(err, 'Login failed. Please check your credentials.');
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8 glow-bg">
      <div className="glass w-full max-w-md rounded-3xl p-8 shadow-2xl dark:bg-dark-900/50 border border-slate-200/20">
        
        {/* Page Title */}
        <div className="text-center mb-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-400 text-white shadow-lg shadow-primary-500/20 mb-4 animate-pulse-slow">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
            Sign in to analyze your documents
          </p>
        </div>

        {/* Input Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                disabled={loading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={loading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-500 py-3 text-sm font-bold text-white shadow-md shadow-primary-500/25 transition-all hover:from-primary-700 hover:to-indigo-600 hover:shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                <LogIn className="h-4.5 w-4.5" />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400 font-semibold">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
