import React, { useState } from 'react';
import { getStoredSupabaseConfig, saveSupabaseConfig, getSupabaseClient } from '../lib/supabase';
import { Database, Key, Globe, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigured: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigured,
}) => {
  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [key, setKey] = useState(currentConfig.key);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setTesting(true);
    setTestResult(null);

    saveSupabaseConfig(url, key);
    const client = getSupabaseClient();

    if (!client) {
      setTestResult({ success: false, message: 'Supabase URL 또는 Key 형식이 올바르지 않습니다.' });
      setTesting(false);
      return;
    }

    try {
      // Test connection using auth getSession
      const { error } = await client.auth.getSession();
      if (error) throw error;

      setTestResult({ success: true, message: 'Supabase 연결 성공! 설정이 저장되었습니다.' });
      setTimeout(() => {
        onConfigured();
        onClose();
      }, 1000);
    } catch (err: any) {
      setTestResult({
        success: false,
        message: `연결 테스트 실패: ${err.message || 'Supabase 설정을 확인해주세요.'}`,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-lg">Supabase 연동 설정</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveAndTest} className="p-6 space-y-4">
          <p className="text-sm text-slate-600">
            화학시약 재고 관리 시스템의 로그인 및 데이터 관리를 위한 Supabase 프로젝트 정보를 입력해주세요.
            (<a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-indigo-600 underline hover:text-indigo-800">Supabase 대시보드</a>의 Project Settings &gt; API에서 확인하실 수 있습니다.)
          </p>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-slate-500" />
              Supabase Project URL
            </label>
            <input
              type="text"
              required
              placeholder="https://your-project-id.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-slate-500" />
              Supabase Anon / Public Key
            </label>
            <input
              type="password"
              required
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono"
            />
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-lg text-sm flex items-start gap-2.5 ${
                testResult.success
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {testResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{testResult.message}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={testing}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg shadow-sm transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {testing ? '연결 확인 중...' : '연결 및 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
