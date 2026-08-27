import React, { useState, useMemo } from 'react';
import { Reagent, FilterState } from '../types';
import { Search, Filter, Plus, Edit3, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, Download, RefreshCw, AlertTriangle, Check, MinusCircle, PlusCircle, FileText } from 'lucide-react';

interface InventoryTableProps {
  reagents: Reagent[];
  userNotes: Record<string, string>;
  onAddReagent: () => void;
  onEditReagent: (reagent: Reagent) => void;
  onDeleteReagent: (reagentId: string) => void;
  onQuickDispense: (reagent: Reagent) => void;
  onOpenNote: (reagent: Reagent) => void;
  onExportCsv: () => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  reagents,
  userNotes,
  onAddReagent,
  onEditReagent,
  onDeleteReagent,
  onQuickDispense,
  onOpenNote,
  onExportCsv,
}) => {
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    hazardClass: 'all',
    storageTemp: 'all',
    location: 'all',
    expiryStatus: 'all',
    manager: 'all',
  });

  const [sortField, setSortField] = useState<keyof Reagent>('reagent_id');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 15;

  // Extract unique values for filters
  const hazardClasses = useMemo(() => Array.from(new Set(reagents.map(r => r.hazard_class).filter(Boolean))), [reagents]);
  const storageTemps = useMemo(() => Array.from(new Set(reagents.map(r => r.storage_temp).filter(Boolean))), [reagents]);
  const locations = useMemo(() => Array.from(new Set(reagents.map(r => r.location).filter(Boolean))), [reagents]);
  const managers = useMemo(() => Array.from(new Set(reagents.map(r => r.emp_name).filter(Boolean))), [reagents]);

  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Filter & Sort logic
  const filteredReagents = useMemo(() => {
    return reagents.filter(r => {
      // Search
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        !filters.search || 
        r.reagent_id.toLowerCase().includes(searchLower) ||
        r.reagent_name.toLowerCase().includes(searchLower) ||
        r.cas_no.toLowerCase().includes(searchLower) ||
        r.remark.toLowerCase().includes(searchLower);

      if (!matchesSearch) return false;

      // Hazard Class
      if (filters.hazardClass !== 'all' && r.hazard_class !== filters.hazardClass) return false;

      // Storage Temp
      if (filters.storageTemp !== 'all' && r.storage_temp !== filters.storageTemp) return false;

      // Location
      if (filters.location !== 'all' && r.location !== filters.location) return false;

      // Manager
      if (filters.manager !== 'all' && r.emp_name !== filters.manager) return false;

      // Expiry Status
      if (filters.expiryStatus !== 'all') {
        if (!r.expiry_date) return false;
        const isExpired = r.expiry_date < today;
        const isWarning = r.expiry_date >= today && r.expiry_date <= thirtyDaysLater;
        
        if (filters.expiryStatus === 'expired' && !isExpired) return false;
        if (filters.expiryStatus === 'warning' && !isWarning) return false;
        if (filters.expiryStatus === 'normal' && (isExpired || isWarning)) return false;
      }

      return true;
    }).sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (valA === null) valA = '';
      if (valB === null) valB = '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortAsc ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();

      if (strA < strB) return sortAsc ? -1 : 1;
      if (strA > strB) return sortAsc ? -1 : 1;
      return 0;
    });
  }, [reagents, filters, sortField, sortAsc, today, thirtyDaysLater]);

  // Pagination
  const totalPages = Math.ceil(filteredReagents.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredReagents.slice(start, start + itemsPerPage);
  }, [filteredReagents, currentPage]);

  const handleSort = (field: keyof Reagent) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">화학시약 재고 관리 대장</h2>
            <p className="text-sm text-slate-500">필터링, 검색, 재고 수량 조정 및 입출고 관리를 수행하세요.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onExportCsv}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-sm font-medium transition-colors border border-slate-300"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>CSV 내보내기</span>
            </button>
            <button
              onClick={onAddReagent}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>신규 시약 등록</span>
            </button>
          </div>
        </div>

        {/* Filter Inputs Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100">
          {/* Search */}
          <div className="relative col-span-full sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="시약명, ID, CAS No, 비고 검색..."
              value={filters.search}
              onChange={(e) => {
                setFilters({ ...filters, search: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          {/* Hazard Filter */}
          <div>
            <select
              value={filters.hazardClass}
              onChange={(e) => {
                setFilters({ ...filters, hazardClass: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">위험물 전체 (위험성)</option>
              {hazardClasses.map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Storage Temp Filter */}
          <div>
            <select
              value={filters.storageTemp}
              onChange={(e) => {
                setFilters({ ...filters, storageTemp: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">보관온도 전체</option>
              {storageTemps.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Expiry Status Filter */}
          <div>
            <select
              value={filters.expiryStatus}
              onChange={(e) => {
                setFilters({ ...filters, expiryStatus: e.target.value as any });
                setCurrentPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">유효기간 상태 전체</option>
              <option value="normal">정상</option>
              <option value="warning">만료 임박 (30일)</option>
              <option value="expired">만료됨</option>
            </select>
          </div>

          {/* Manager Filter */}
          <div>
            <select
              value={filters.manager}
              onChange={(e) => {
                setFilters({ ...filters, manager: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">담당자 전체</option>
              {managers.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('reagent_id')}>
                  <div className="flex items-center gap-1">
                    <span>ID</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('reagent_name')}>
                  <div className="flex items-center gap-1">
                    <span>시약명</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4">CAS No.</th>
                <th className="py-3 px-4">위험성</th>
                <th className="py-3 px-4">보관온도</th>
                <th className="py-3 px-4">위치</th>
                <th className="py-3 px-4 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('remain_qty')}>
                  <div className="flex items-center justify-end gap-1">
                    <span>잔여량</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('expiry_date')}>
                  <div className="flex items-center gap-1">
                    <span>유효기간</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4">담당자</th>
                <th className="py-3 px-4">비고</th>
                <th className="py-3 px-4 text-center">개인노트</th>
                <th className="py-3 px-4 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-500">
                    조건에 일치하는 시약 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                paginatedData.map((r) => {
                  const isExpired = r.expiry_date && r.expiry_date < today;
                  const isWarning = r.expiry_date && r.expiry_date >= today && r.expiry_date <= thirtyDaysLater;
                  const isLowStock = r.remain_qty !== null && r.init_qty > 0 && (r.remain_qty / r.init_qty) <= 0.15;

                  return (
                    <tr key={r.reagent_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">{r.reagent_id}</td>
                      <td className="py-3 px-4 font-medium text-slate-900">{r.reagent_name}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">{r.cas_no}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          r.hazard_class === '인화성' ? 'bg-amber-100 text-amber-800' :
                          r.hazard_class === '독성' ? 'bg-purple-100 text-purple-800' :
                          r.hazard_class === '부식성' ? 'bg-rose-100 text-rose-800' :
                          r.hazard_class === '산화성' ? 'bg-orange-100 text-orange-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {r.hazard_class}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          r.storage_temp === '-20℃' ? 'bg-indigo-100 text-indigo-800' :
                          r.storage_temp === '4℃' ? 'bg-cyan-100 text-cyan-800' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>
                          {r.storage_temp}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium text-xs">{r.location}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <span className={`font-semibold ${isLowStock ? 'text-rose-600' : 'text-slate-900'}`}>
                            {r.remain_qty !== null ? r.remain_qty.toLocaleString() : '결측'}
                          </span>
                          <span className="text-xs text-slate-500">{r.qty_unit}</span>
                          {isLowStock && (
                            <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded font-bold" title="재고 부족">
                              부족
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs ${isExpired ? 'text-rose-600 font-bold' : isWarning ? 'text-amber-600 font-bold' : 'text-slate-600'}`}>
                            {r.expiry_date || '미기재'}
                          </span>
                          {isExpired && <span className="text-[10px] bg-rose-100 text-rose-800 px-1.5 rounded">만료</span>}
                          {isWarning && <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 rounded">임박</span>}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{r.emp_name}</td>
                      <td className="py-3 px-4 text-slate-500 text-xs truncate max-w-[120px]" title={r.remark}>
                        {r.remark || '-'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => onOpenNote(r)}
                          className={`px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 text-xs font-medium ${
                            userNotes[r.reagent_id]
                              ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border border-indigo-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                          }`}
                          title={userNotes[r.reagent_id] ? `작성된 노트: ${userNotes[r.reagent_id]}` : '개인 노트 작성'}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{userNotes[r.reagent_id] ? '노트 있음' : '작성'}</span>
                        </button>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onQuickDispense(r)}
                            className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition-colors"
                            title="출고/사용 수량 조정"
                          >
                            <MinusCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEditReagent(r)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                            title="수정"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`시약 [${r.reagent_id}] ${r.reagent_name}을(를) 삭제하시겠습니까?`)) {
                                onDeleteReagent(r.reagent_id);
                              }
                            }}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-600">
          <div>
            총 <span className="font-semibold text-slate-900">{filteredReagents.length}</span> 건의 시약 (전체 {reagents.length}건 중)
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium text-slate-700">
              {currentPage} / {totalPages || 1} 페이지
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
