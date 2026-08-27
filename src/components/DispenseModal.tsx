import React, { useState } from 'react';
import { Reagent } from '../types';
import { X, MinusCircle, PlusCircle, Beaker } from 'lucide-react';

interface DispenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  reagent: Reagent | null;
  onUpdateQuantity: (reagentId: string, newRemainQty: number, remarkNote?: string) => void;
}

export const DispenseModal: React.FC<DispenseModalProps> = ({
  isOpen,
  onClose,
  reagent,
  onUpdateQuantity,
}) => {
  const [mode, setMode] = useState<'use' | 'restock'>('use');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');

  if (!isOpen || !reagent) return null;

  const currentRemain = reagent.remain_qty !== null ? reagent.remain_qty : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      alert('유효한 수량을 입력해주세요.');
      return;
    }

    let updated = mode === 'use' ? currentRemain - val : currentRemain + val;
    if (updated < 0) updated = 0;
    if (updated > reagent.init_qty && mode === 'restock') {
      // Allow exceeding init_qty or adjust init_qty? Let's keep it simple
    }

    const remarkText = note ? `${reagent.remark ? reagent.remark + ' / ' : ''}${mode === 'use' ? '출고' : '입고'}: ${val}${reagent.qty_unit} (${note})` : reagent.remark;

    onUpdateQuantity(reagent.reagent_id, updated, remarkText);
    onClose();
    setAmount('');
    setNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center space-x-2">
            <Beaker className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold">시약 수량 조정 (출고/입고)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
            <div className="text-xs font-semibold text-slate-500 font-mono">{reagent.reagent_id}</div>
            <div className="text-base font-bold text-slate-900">{reagent.reagent_name}</div>
            <div className="text-xs text-slate-600 flex justify-between pt-1">
              <span>위치: {reagent.location}</span>
              <span>현재 잔여량: <strong className="text-slate-900">{currentRemain} {reagent.qty_unit}</strong> (최초 {reagent.init_qty} {reagent.qty_unit})</span>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('use')}
              className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                mode === 'use' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MinusCircle className="w-4 h-4" /> 사용 / 출고
            </button>
            <button
              type="button"
              onClick={() => setMode('restock')}
              className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                mode === 'restock' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PlusCircle className="w-4 h-4" /> 추가 / 입고
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {mode === 'use' ? '사용량 입력' : '입고량 입력'} ({reagent.qty_unit}) *
            </label>
            <input
              type="number"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="예: 25.5"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 font-medium"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">조정 사유 / 메모</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="예: 실습 실험 분석용 소모, 정기 보충 등"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-white rounded-xl text-sm font-medium shadow-sm transition-colors ${
                mode === 'use' ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              {mode === 'use' ? '출고 반영하기' : '입고 반영하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
