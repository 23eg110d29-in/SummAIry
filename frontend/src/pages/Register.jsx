import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, UserPlus, Sparkles } from 'lucide-react';
import { authAPI, getApiErrorMessage, isAuthSuccess } from '../services/api';
import toast from 'react-hot-toast';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const { name, email, password, confirmPassword } = formData;
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      toast.error('Please fill in all fields.');
      return null;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      toast.error('Please enter a valid email address.');
      return null;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return null;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return null;
    }

    return {
      name: trimmedName,
      email: trimmedEmail,
      password,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = validateForm();
    if (!payload) {
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.register(payload);

      if (!isAuthSuccess(res)) {
        toast.error(res?.message || 'Registration failed. Please try again.');
        return;
      }

      toast.success(res?.message || 'Account created successfully! Please sign in.');
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Register error:', err);
      const errMsg = getApiErrorMessage(err, 'Registration failed. Please try again.');
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8 glow-bg">
      <div className="glass w-full max-w-md rounded-3xl p-8 shadow-2xl dark:bg-dark-900/50 border border-slate-200/20">
        <div className="text-center mb-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-400 text-white shadow-lg shadow-primary-500/20 mb-4 animate-pulse-slow">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Create Account
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
            Get intelligent summaries in seconds
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative flex items-center">
              <User className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                disabled={loading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-2.5 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                disabled={loading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-2.5 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                disabled={loading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-2.5 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 h-5 w-5 text-slate-400" />
              <input
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                disabled={loading}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-2.5 pl-12 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:bg-white dark:border-slate-800 dark:bg-dark-950/40 dark:text-white dark:focus:border-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-500 py-3 text-sm font-bold text-white shadow-md shadow-primary-500/25 transition-all hover:from-primary-700 hover:to-indigo-600 hover:shadow-lg disabled:opacity-50 mt-2"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <UserPlus className="h-4.5 w-4.5" />
                Sign Up
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400 font-semibold">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
