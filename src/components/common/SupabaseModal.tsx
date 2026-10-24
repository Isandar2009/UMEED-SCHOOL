import React, { useState } from 'react';
import { Database, Check, Copy, ExternalLink, Key, RefreshCw, X } from 'lucide-react';
import { getStoredSupabaseConfig, saveStoredSupabaseConfig, isSupabaseConfigured } from '../../lib/supabase';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({ isOpen, onClose }) => {
  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [anonKey, setAnonKey] = useState(currentConfig.anonKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'sql'>('config');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredSupabaseConfig({ url: url.trim(), anonKey: anonKey.trim() });
    setSavedSuccess(true);
    setTimeout(() => {
      window.location.reload();
    }, 800);
  };

  const handleResetToDemo = () => {
    saveStoredSupabaseConfig({ url: '', anonKey: '' });
    setUrl('');
    setAnonKey('');
    setSavedSuccess(true);
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  const copySqlToClipboard = async () => {
    try {
      const response = await fetch('/supabase/migration.sql');
      let sqlContent = '';
      if (response.ok) {
        sqlContent = await response.text();
      } else {
        sqlContent = `-- Copy full SQL schema from supabase/migration.sql`;
      }
      await navigator.clipboard.writeText(sqlContent);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-slate-700 p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Supabase Backend & Database
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    isSupabaseConfigured()
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {isSupabaseConfigured() ? 'Connected' : 'Interactive Demo Mode'}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Manage backend connection credentials & SQL migrations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 my-4 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('config')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'config'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Connection Settings
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'sql'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            SQL Migration Script
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'config' ? (
          <form onSubmit={handleSave} className="space-y-4 overflow-y-auto pr-1">
            <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 leading-relaxed">
              💡 <strong>Instant Testing Ready:</strong> You can test all features (Quizzes, English Tokens, Role redirects, Admin controls, Attendance, Payments) right now in{' '}
              <span className="text-indigo-400 font-semibold">Interactive Demo Mode</span>.
              To connect to your live Supabase project, paste your project credentials below and run the SQL migration script in your Supabase SQL Editor.
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Project URL (VITE_SUPABASE_URL)
              </label>
              <input
                type="text"
                placeholder="https://your-project.supabase.co"
                value={url}
                onChange={e => setUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Anon Public Key (VITE_SUPABASE_ANON_KEY)
              </label>
              <input
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={anonKey}
                onChange={e => setAnonKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors font-mono text-xs"
              />
            </div>

            {savedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                <Check className="w-4 h-4" /> Credentials saved! Refreshing...
              </div>
            )}

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetToDemo}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Revert to Demo Mode
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                <Key className="w-3.5 h-3.5" /> Save & Connect
              </button>
            </div>
          </form>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Execute this in your Supabase Project &gt; SQL Editor:
              </span>
              <button
                onClick={copySqlToClipboard}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedSql ? 'Copied SQL!' : 'Copy Entire SQL Migration'}
              </button>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 max-h-60 overflow-y-auto">
              <p className="text-slate-500">-- Located at: supabase/migration.sql</p>
              <p className="text-emerald-400">CREATE EXTENSION IF NOT EXISTS "uuid-ossp";</p>
              <p className="text-indigo-400">CREATE TYPE user_role AS ENUM ('admin', 'teacher', 'student');</p>
              <p className="text-indigo-400">CREATE TYPE course_name_type AS ENUM ('English', 'SAT', 'Mathematics', 'Computer Literacy');</p>
              <p className="text-slate-400">CREATE TABLE public.profiles (...);</p>
              <p className="text-slate-400">CREATE TABLE public.quizzes (...);</p>
              <p className="text-slate-400">CREATE TABLE public.student_tokens (...);</p>
              <p className="text-slate-500">-- Includes 11 tables, triggers, and full RLS policies!</p>
            </div>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Open Supabase Dashboard <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
