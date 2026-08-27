import React from 'react';
import { Reagent, ActiveTab } from '../types';
import { Beaker, AlertTriangle, ShieldAlert, CheckCircle2, TrendingDown, MapPin, Thermometer, User, ArrowRight } from 'lucide-react';

interface DashboardProps {
  reagents: Reagent[];
  setActiveTab: (tab: ActiveTab) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ reagents, setActiveTab }) => {
  const totalCount = reagents.length;
  
  // Expiry checks
  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const expiredList = reagents.filter(r => r.expiry_date && r.expiry_date < today);
  const expiringSoonList = reagents.filter(r => r.expiry_date && r.expiry_date >= today && r.expiry_date <= thirtyDaysLater);
  const lowStockList = reagents.filter(r => r.remain_qty !== null && r.init_qty > 0 && (r.remain_qty / r.init_qty) <= 0.15);
  const nullQtyList = reagents.filter(r => r.remain_qty === null);

  // Hazard breakdown
  const hazardCounts: Record<string, number> = {};
  reagents.forEach(r => {
    const h = r.hazard_class || '미분류';
    hazardCounts[h] = (hazardCounts[h] || 0) + 1;
  });

  // Storage temp breakdown
  const storageCounts: Record<string, number> = {};
  reagents.forEach(r => {
    const s = r.storage_temp || '미지정';
    storageCounts[s] = (storageCounts[s] || 0) + 1;
  });

  // Location breakdown (LAB-1, LAB-2, LAB-3)
  const labCounts: Record<string, number> = {};
  reagents.forEach(r => {
    const labMatch = r.location.match(/^(LAB-\d+)/);
    const lab = labMatch ? labMatch[1] : '기타';
    labCounts[lab] = (labCounts[lab] || 0) + 1;
  });

  // Manager breakdown
  const managerCounts: Record<string, number> = {};
  reagents.forEach(r => {
    const m = r.emp_name || '미지정';
    managerCounts[m] = (managerCounts[m] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl border border-blue-800/40">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-medium mb-3 border border-blue-400/30">
              <Beaker className="w-3.5 h-3.5" /> 연구실 안전 및 재고 통합 현황
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">화학시약 재고 모니터링 대시보드</h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              실험실 내 등록된 모든 시약(총 {totalCount}건)의 유효기간, 잔여량, 보관 장소 및 위험물 분류 상태를 실시간으로 확인하고 관리하세요.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('inventory')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all shadow-md flex items-center gap-2"
            >
              재고 목록 이동 <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" /> 알림 ({expiredList.length + expiringSoonList.length})
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Reagents */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">등록 시약 품목</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Beaker className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-bold text-slate-900">{totalCount} <span className="text-sm font-normal text-slate-500">건</span></div>
            <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">정상 관리중</span>
          </div>
        </div>

        {/* Expired / Expiring Soon */}
        <div 
          onClick={() => setActiveTab('alerts')}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">유효기간 경과/임박</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl group-hover:bg-amber-100 transition-colors">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-bold text-amber-600">
              {expiredList.length + expiringSoonList.length} <span className="text-sm font-normal text-slate-500">건</span>
            </div>
            <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-medium">
              만료 {expiredList.length} / 임박 {expiringSoonList.length}
            </span>
          </div>
        </div>

        {/* Low Stock */}
        <div 
          onClick={() => setActiveTab('inventory')}
          className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">잔여량 부족 (15% 이하)</span>
            <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl group-hover:bg-rose-100 transition-colors">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-bold text-rose-600">
              {lowStockList.length} <span className="text-sm font-normal text-slate-500">건</span>
            </div>
            <span className="text-xs text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full font-medium">재입고 검토 필요</span>
          </div>
        </div>

        {/* Active Locations */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">보관 구역 (LAB)</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div className="text-3xl font-bold text-slate-900">{Object.keys(labCounts).length} <span className="text-sm font-normal text-slate-500">구역</span></div>
            <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-medium">LAB-1, 2, 3</span>
          </div>
        </div>
      </div>

      {/* Detailed Breakdown Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hazard Class Breakdown */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            위험물 분류별 현황
          </h3>
          <div className="space-y-3">
            {Object.entries(hazardCounts).map(([hazard, count]) => {
              const percentage = Math.round((count / totalCount) * 100);
              const badgeColor = 
                hazard === '인화성' ? 'bg-amber-100 text-amber-800' :
                hazard === '독성' ? 'bg-purple-100 text-purple-800' :
                hazard === '부식성' ? 'bg-rose-100 text-rose-800' :
                hazard === '산화성' ? 'bg-orange-100 text-orange-800' :
                'bg-slate-100 text-slate-700';

              return (
                <div key={hazard} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${badgeColor}`}>{hazard}</span>
                    <span className="font-medium text-slate-700">{count}건 ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        hazard === '인화성' ? 'bg-amber-500' :
                        hazard === '독성' ? 'bg-purple-500' :
                        hazard === '부식성' ? 'bg-rose-500' :
                        hazard === '산화성' ? 'bg-orange-500' :
                        'bg-slate-400'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Storage Temperature Breakdown */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Thermometer className="w-5 h-5 text-blue-500" />
            보관 온도별 현황
          </h3>
          <div className="space-y-3">
            {Object.entries(storageCounts).map(([temp, count]) => {
              const percentage = Math.round((count / totalCount) * 100);
              const tempBadge = 
                temp === '-20℃' ? 'bg-indigo-100 text-indigo-800' :
                temp === '4℃' ? 'bg-cyan-100 text-cyan-800' :
                'bg-emerald-100 text-emerald-800';

              return (
                <div key={temp} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${tempBadge}`}>{temp}</span>
                    <span className="font-medium text-slate-700">{count}건 ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        temp === '-20℃' ? 'bg-indigo-500' :
                        temp === '4℃' ? 'bg-cyan-500' :
                        'bg-emerald-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lab Location Breakdown */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5 text-indigo-500" />
            실험실 위치별 보관 현황
          </h3>
          <div className="space-y-3">
            {Object.entries(labCounts).map(([lab, count]) => {
              const percentage = Math.round((count / totalCount) * 100);
              return (
                <div key={lab} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-800">{lab}</span>
                    <span className="font-medium text-slate-700">{count}건 ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Urgent Attention / Safety Alert Summary Box */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            즉시 조치 필요 시약 항목 요약
          </h3>
          <button
            onClick={() => setActiveTab('alerts')}
            className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            전체 알림 보기 <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {expiredList.length === 0 && expiringSoonList.length === 0 ? (
          <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-medium text-slate-700">유효기간이 만료되었거나 임박한 시약이 없습니다.</p>
            <p className="text-xs text-slate-400 mt-1">모든 시약이 안전하게 관리되고 있습니다.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">시약명</th>
                  <th className="py-3 px-4">보관위치</th>
                  <th className="py-3 px-4">유효기간</th>
                  <th className="py-3 px-4">담당자</th>
                  <th className="py-3 px-4">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...expiredList, ...expiringSoonList].slice(0, 5).map((r) => {
                  const isExpired = r.expiry_date && r.expiry_date < today;
                  return (
                    <tr key={r.reagent_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-900">{r.reagent_id}</td>
                      <td className="py-3 px-4 font-medium text-slate-900">{r.reagent_name}</td>
                      <td className="py-3 px-4 text-slate-600">{r.location}</td>
                      <td className="py-3 px-4 text-slate-600">{r.expiry_date || '미기재'}</td>
                      <td className="py-3 px-4 text-slate-600">{r.emp_name}</td>
                      <td className="py-3 px-4">
                        {isExpired ? (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                            만료됨
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                            만료 임박 (30일 이내)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
