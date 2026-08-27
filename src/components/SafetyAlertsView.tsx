import React, { useState } from 'react';
import { Reagent } from '../types';
import { AlertTriangle, ShieldAlert, Calendar, CheckCircle2, ArrowRight } from 'lucide-react';

interface SafetyAlertsViewProps {
  reagents: Reagent[];
  onEditReagent: (reagent: Reagent) => void;
}

export const SafetyAlertsView: React.FC<SafetyAlertsViewProps> = ({ reagents, onEditReagent }) => {
  const [subTab, setSubTab] = useState<'expiry' | 'hazard'>('expiry');

  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const expiredList = reagents.filter(r => r.expiry_date && r.expiry_date < today);
  const expiringSoonList = reagents.filter(r => r.expiry_date && r.expiry_date >= today && r.expiry_date <= thirtyDaysLater);

  const hazardGrouped = reagents.reduce((acc, r) => {
    const h = r.hazard_class || '미분류';
    if (!acc[h]) acc[h] = [];
    acc[h].push(r);
    return acc;
  }, {} as Record<string, Reagent[]>);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            유효기간 및 실험실 안전 관리 센터
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            유효기간 경과 시약, 만료 임박 시약 및 위험물 안전 보관 현황을 모니터링합니다.
          </p>
        </div>

        {/* SubTab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setSubTab('expiry')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              subTab === 'expiry' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            유효기간 알림 ({expiredList.length + expiringSoonList.length})
          </button>
          <button
            onClick={() => setSubTab('hazard')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              subTab === 'hazard' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            위험물 안전 분류 ({Object.keys(hazardGrouped).length})
          </button>
        </div>
      </div>

      {subTab === 'expiry' ? (
        <div className="space-y-6">
          {/* Expired Section */}
          <div className="bg-white rounded-2xl border border-rose-200 shadow-xs overflow-hidden">
            <div className="bg-rose-50 px-6 py-4 border-b border-rose-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-rose-900">유효기간 경과 시약 ({expiredList.length}건)</h3>
              </div>
              <span className="text-xs bg-rose-200 text-rose-800 px-2.5 py-1 rounded-full font-semibold">
                즉시 폐기 또는 재평가 필요
              </span>
            </div>

            {expiredList.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-medium text-slate-700">유효기간이 경과한 시약이 없습니다.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">시약명</th>
                      <th className="py-3 px-4">CAS No.</th>
                      <th className="py-3 px-4">위치</th>
                      <th className="py-3 px-4">잔여량</th>
                      <th className="py-3 px-4">유효기간</th>
                      <th className="py-3 px-4">담당자</th>
                      <th className="py-3 px-4 text-center">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expiredList.map(r => (
                      <tr key={r.reagent_id} className="hover:bg-rose-50/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-medium text-slate-900">{r.reagent_id}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{r.reagent_name}</td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-500">{r.cas_no}</td>
                        <td className="py-3 px-4 text-slate-600">{r.location}</td>
                        <td className="py-3 px-4 font-medium">{r.remain_qty !== null ? `${r.remain_qty} ${r.qty_unit}` : '-'}</td>
                        <td className="py-3 px-4 text-rose-600 font-bold">{r.expiry_date}</td>
                        <td className="py-3 px-4 text-slate-600">{r.emp_name}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => onEditReagent(r)}
                            className="px-3 py-1 bg-slate-900 text-white text-xs rounded-lg hover:bg-slate-800 transition-colors"
                          >
                            정보 수정
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Expiring Soon Section */}
          <div className="bg-white rounded-2xl border border-amber-200 shadow-xs overflow-hidden">
            <div className="bg-amber-50 px-6 py-4 border-b border-amber-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-amber-900">유효기간 만료 임박 시약 - 30일 이내 ({expiringSoonList.length}건)</h3>
              </div>
              <span className="text-xs bg-amber-200 text-amber-800 px-2.5 py-1 rounded-full font-semibold">
                선사용 권장
              </span>
            </div>

            {expiringSoonList.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-medium text-slate-700">30일 이내 만료되는 시약이 없습니다.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">시약명</th>
                      <th className="py-3 px-4">CAS No.</th>
                      <th className="py-3 px-4">위치</th>
                      <th className="py-3 px-4">잔여량</th>
                      <th className="py-3 px-4">유효기간</th>
                      <th className="py-3 px-4">담당자</th>
                      <th className="py-3 px-4 text-center">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expiringSoonList.map(r => (
                      <tr key={r.reagent_id} className="hover:bg-amber-50/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-medium text-slate-900">{r.reagent_id}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{r.reagent_name}</td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-500">{r.cas_no}</td>
                        <td className="py-3 px-4 text-slate-600">{r.location}</td>
                        <td className="py-3 px-4 font-medium">{r.remain_qty !== null ? `${r.remain_qty} ${r.qty_unit}` : '-'}</td>
                        <td className="py-3 px-4 text-amber-600 font-bold">{r.expiry_date}</td>
                        <td className="py-3 px-4 text-slate-600">{r.emp_name}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => onEditReagent(r)}
                            className="px-3 py-1 bg-slate-900 text-white text-xs rounded-lg hover:bg-slate-800 transition-colors"
                          >
                            정보 수정
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(Object.entries(hazardGrouped) as [string, Reagent[]][]).map(([hazard, list]) => (
            <div key={hazard} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className={`w-5 h-5 ${
                    hazard === '인화성' ? 'text-amber-500' :
                    hazard === '독성' ? 'text-purple-500' :
                    hazard === '부식성' ? 'text-rose-500' :
                    hazard === '산화성' ? 'text-orange-500' :
                    'text-slate-500'
                  }`} />
                  <h3 className="font-bold text-slate-900 text-lg">{hazard} 물질</h3>
                </div>
                <span className="px-3 py-1 bg-slate-100 text-slate-800 text-xs font-semibold rounded-full">
                  총 {list.length}건
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {hazard === '인화성' && '화기 주의 및 환기가 잘 되는 장소에 보관하며 인화성 물질 보관함을 사용해야 합니다.'}
                {hazard === '독성' && '누출 방지 및 시건장치가 구비된 독성 물질 전용 보관함에 보관하세요.'}
                {hazard === '부식성' && '산/알칼리 부식성 물질로 내화학성 전용 용기 및 받침대를 사용하세요.'}
                {hazard === '산화성' && '가연성 물질과 격리 보관하고 지정된 저온(-20℃ 등) 또는 건조 상태를 유지하세요.'}
                {hazard === '해당없음' && '일반 시약으로 지정된 실험실 선반 및 캐비닛에 보관합니다.'}
              </p>
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {list.map(r => (
                  <div key={r.reagent_id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                    <div>
                      <span className="font-mono font-bold text-slate-900 mr-2">{r.reagent_id}</span>
                      <span className="font-medium text-slate-800">{r.reagent_name}</span>
                    </div>
                    <div className="text-slate-500">
                      <span>{r.location}</span> | <span className="font-semibold text-slate-700">{r.remain_qty !== null ? `${r.remain_qty}${r.qty_unit}` : '결측'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
