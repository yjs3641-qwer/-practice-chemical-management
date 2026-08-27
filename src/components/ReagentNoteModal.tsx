import React, { useState, useEffect } from 'react';
import { Reagent } from '../types';
import { FileText, X, Save, ShieldCheck, Lock } from 'lucide-react';

interface ReagentNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  reagent: Reagent | null;
  currentNote: string;
  onSaveNote: (reagentId: string, noteText: string) => Promise<void>;
  userEmail?: string | null;
}

export const ReagentNoteModal: React.FC<ReagentNoteModalProps> = ({
  isOpen,
  onClose,
  reagent,
  currentNote,
  onSaveNote,
  userEmail,
}) => {
  const [noteText, setNoteText] = useState(currentNote);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNoteText(currentNote || '');
  }, [currentNote, reagent]);

  if (!isOpen || !reagent) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveNote(reagent.reagent_id, noteText);
      onClose();
    } catch (err) {
      console.error('Failed to save note:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-lg">연구원 개인 노트</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
                {reagent.reagent_id}
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                본인만 확인 가능 (Supabase RLS)
              </span>
            </div>
            <h4 className="font-bold text-slate-900 text-base">{reagent.reagent_name}</h4>
            <div className="text-xs text-slate-600 grid grid-cols-2 gap-2 pt-1 border-t border-slate-200">
              <div>CAS No: <span className="font-mono text-slate-800">{reagent.cas_no}</span></div>
              <div>보관위치: <span className="text-slate-800">{reagent.location}</span></div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center justify-between">
              <span>연구 노트 및 특이사항 (개인 기록)</span>
              <span className="text-xs text-slate-400 font-normal">{userEmail || '로그인 연구원'}</span>
            </label>
            <textarea
              rows={5}
              placeholder="이 시약에 대한 실험 메모, 제조사 특이사항, 주의할 점 등을 자유롭게 기록하세요. (오직 본인 계정으로 로그인한 경우에만 조회 및 수정이 가능합니다)"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full p-3.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? '저장 중...' : '노트 저장하기'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
