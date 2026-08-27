import React, { useState } from 'react';
import { getSupabaseClient, getStoredSupabaseConfig } from '../lib/supabase';
import { Beaker, Mail, Lock, ArrowRight, ShieldCheck, Database, Settings } from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: () => void;
  onOpenConfig: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess, onOpenConfig }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const config = getStoredSupabaseConfig();
  const isConfigured = Boolean(config.url && config.key);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const client = getSupabaseClient();
    if (!client) {
      setErrorMessage('Supabase 설정이 완료되지 않았습니다. 우측 상단의 "Supabase 설정" 버튼을 눌러 프로젝트 정보를 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await client.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setSuccessMessage('회원가입이 완료되었습니다! 이메일 인증이 필요할 수 있습니다. 로그인해주세요.');
        setIsSignUp(false);
      } else {
        const { data, error } = await client.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.session) {
          onLoginSuccess();
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || '인증 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow & particles decoration */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative z-10 animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-8 text-white text-center relative">
          <button
            onClick={onOpenConfig}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors backdrop-blur-xs"
            title="Supabase 설정 변경"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">Supabase 설정</span>
          </button>

          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md border border-white/20 shadow-inner">
            <Beaker className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">연구실 화학시약 관리시스템</h1>
          <p className="text-slate-300 text-sm mt-1">Lab Reagent & Safety Inventory System</p>
          
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Database className="w-3.5 h-3.5" />
            {isConfigured ? 'Supabase 연동됨' : 'Supabase 설정 필요'}
          </div>
        </div>

        <div className="p-8">
          {!isConfigured && (
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm space-y-2">
              <div className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                Supabase 연결 설정이 필요합니다
              </div>
              <p className="text-xs text-amber-700 leading-relaxed">
                로그인 및 데이터 저장을 위해 Supabase Project URL과 Anon Key를 먼저 설정해주세요.
              </p>
              <button
                type="button"
                onClick={onOpenConfig}
                className="w-full mt-2 bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg text-xs transition-colors"
              >
                지금 Supabase 설정하기
              </button>
            </div>
          )}

          <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(false);
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                !isSignUp ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(true);
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                isSignUp ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              회원가입
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                이메일 주소
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  placeholder="researcher@lab.ac.kr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                비밀번호
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl leading-relaxed">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl leading-relaxed">
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium py-3 px-4 rounded-xl shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
            >
              <span>{loading ? '처리 중...' : isSignUp ? '회원가입하기' : '로그인'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
            연구실 안전 및 화학시약 재고 관리 시스템 · Supabase 인증 연동
          </div>
        </div>
      </div>
    </div>
  );
};
