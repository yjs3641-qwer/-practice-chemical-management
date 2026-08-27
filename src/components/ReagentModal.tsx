import React, { useState, useEffect } from 'react';
import { Reagent } from '../types';
import { X, Save, Beaker } from 'lucide-react';

interface ReagentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (reagent: Reagent, isEditing: boolean) => void;
  initialData?: Reagent | null;
  existingIds: string[];
}

export const ReagentModal: React.FC<ReagentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  existingIds,
}) => {
  const [formData, setFormData] = useState<Reagent>({
    reagent_id: '',
    reagent_name: '',
    cas_no: '',
    hazard_class: '인화성',
    storage_temp: 'RT',
    location: 'LAB-1 A-01',
    init_qty: 100,
    remain_qty: 100,
    qty_unit: 'mL',
    receipt_date: new Date().toISOString().split('T')[0],
    expiry_date: '',
    emp_name: '김철수',
    remark: '',
  });

  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      // Auto generate next ID like RG-081
      const nextNum = existingIds.length > 0 
        ? Math.max(...existingIds.map(id => parseInt(id.replace('RG-', '') || '0', 10))) + 1 
        : 1;
      const newId = `RG-${String(nextNum).padStart(3, '0')}`;

      setFormData({
        reagent_id: newId,
        reagent_name: '',
        cas_no: '900-0',
        hazard_class: '인화성',
        storage_temp: 'RT',
        location: 'LAB-1 A-01',
        init_qty: 500,
        remain_qty: 500,
        qty_unit: 'mL',
        receipt_date: new Date().toISOString().split('T')[0],
        expiry_date: '',
        emp_name: '김철수',
        remark: '',
      });
    }
    setError('');
  }, [initialData, isOpen, existingIds]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reagent_id.trim()) {
      setError('시약 ID는 필수 입력 항목입니다.');
      return;
    }
    if (!formData.reagent_name.trim()) {
      setError('시약명은 필수 입력 항목입니다.');
      return;
    }

    onSave(formData, !!initialData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center space-x-2">
            <Beaker className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold">
              {initialData ? `시약 수정 (${initialData.reagent_id})` : '신규 화학시약 등록'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-50 text-rose-700 text-sm rounded-xl border border-rose-200 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Reagent ID */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">시약 ID</label>
              <input
                type="text"
                value={formData.reagent_id}
                disabled={!!initialData}
                onChange={(e) => setFormData({ ...formData, reagent_id: e.target.value })}
                className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-xl text-sm font-mono disabled:opacity-60"
                required
              />
            </div>

            {/* Reagent Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">시약명 *</label>
              <input
                type="text"
                value={formData.reagent_name}
                onChange={(e) => setFormData({ ...formData, reagent_name: e.target.value })}
                placeholder="예: TOL-Y, AO-11"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* CAS No */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CAS 번호</label>
              <input
                type="text"
                value={formData.cas_no}
                onChange={(e) => setFormData({ ...formData, cas_no: e.target.value })}
                placeholder="예: 900-06-6"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Hazard Class */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">위험물 분류</label>
              <select
                value={formData.hazard_class}
                onChange={(e) => setFormData({ ...formData, hazard_class: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="인화성">인화성</option>
                <option value="독성">독성</option>
                <option value="부식성">부식성</option>
                <option value="산화성">산화성</option>
                <option value="해당없음">해당없음</option>
              </select>
            </div>

            {/* Storage Temp */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">보관 온도</label>
              <select
                value={formData.storage_temp}
                onChange={(e) => setFormData({ ...formData, storage_temp: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="RT">RT (실온)</option>
                <option value="4℃">4℃ (냉장)</option>
                <option value="-20℃">-20℃ (냉동)</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">보관 위치 (위치 태그)</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="예: LAB-1 A-01"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Init Qty */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">최초 입고량</label>
              <input
                type="number"
                step="any"
                value={formData.init_qty}
                onChange={(e) => setFormData({ ...formData, init_qty: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Remain Qty */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">잔여량</label>
              <input
                type="number"
                step="any"
                value={formData.remain_qty !== null ? formData.remain_qty : ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  remain_qty: e.target.value === '' ? null : parseFloat(e.target.value) 
                })}
                placeholder="결측 시 비워둠"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Qty Unit */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">단위</label>
              <select
                value={formData.qty_unit}
                onChange={(e) => setFormData({ ...formData, qty_unit: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="mL">mL</option>
                <option value="g">g</option>
                <option value="L">L</option>
                <option value="kg">kg</option>
              </select>
            </div>

            {/* Manager Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">담당자</label>
              <input
                type="text"
                value={formData.emp_name}
                onChange={(e) => setFormData({ ...formData, emp_name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Receipt Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">입고일</label>
              <input
                type="date"
                value={formData.receipt_date}
                onChange={(e) => setFormData({ ...formData, receipt_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Expiry Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">유효기간</label>
              <input
                type="date"
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Remark */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">비고 및 특이사항</label>
            <input
              type="text"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              placeholder="예: 개봉 사용중, 소분 용기 사용, 밀폐 보관 등"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Footer buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>저장</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
