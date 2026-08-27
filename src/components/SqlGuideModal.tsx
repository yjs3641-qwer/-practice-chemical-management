import React, { useState } from 'react';
import { Database, X, Copy, Check, Terminal, ShieldCheck } from 'lucide-react';

interface SqlGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SqlGuideModal: React.FC<SqlGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sqlQuery = `-- 1. 연구원 개인 노트 테이블 생성 (reagent_notes)
create table public.reagent_notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null default auth.uid(),
  reagent_id text not null,
  note_text text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint unique_user_reagent unique (user_id, reagent_id)
);

-- 2. Row Level Security (RLS) 활성화
alter table public.reagent_notes enable row level security;

-- 3. RLS 보안 정책 설정 (오직 본인(auth.uid() = user_id)의 노트만 조회, 생성, 수정, 삭제 가능)
create policy "Users can view their own notes"
  on public.reagent_notes for select
  using (auth.uid() = user_id);

create policy "Users can insert their own notes"
  on public.reagent_notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own notes"
  on public.reagent_notes for update
  using (auth.uid() = user_id);

create policy "Users can delete their own notes"
  on public.reagent_notes for delete
  using (auth.uid() = user_id);`;

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-lg">Supabase SQL 쿼리 가이드 (연구원 노트)</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-900 text-sm space-y-2">
            <div className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Row Level Security (RLS) 보안 적용 안내
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Supabase 대시보드의 <strong>SQL Editor</strong>에서 아래 쿼리를 실행하시면, 각 연구원이 작성한 메모가 자신만의 계정(`auth.uid()`)으로 안전하게 격리되어 저장됩니다. 다른 연구원의 노트는 절대 조회할 수 없습니다.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                실행할 SQL 쿼리문
              </label>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-lg transition-colors font-medium"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                <span>{copied ? '복사됨!' : 'SQL 복사하기'}</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-400 rounded-xl text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800">
              {sqlQuery}
            </pre>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Supabase 프로젝트 &gt; SQL Editor &gt; New Query에서 붙여넣고 Run을 누르세요.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl transition-colors shadow-sm"
            >
              확인 완료
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
