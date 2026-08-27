import React from 'react';
import { X, FileText, CheckCircle2 } from 'lucide-react';

interface PrdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrdModal: React.FC<PrdModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold">연구실 화학시약 재고 관리 시스템 — PRD 문서</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 max-h-[75vh] overflow-y-auto text-slate-800 text-sm leading-relaxed">
          {/* Document Meta Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-200">
                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-700 w-1/4">문서 ID</td>
                  <td className="p-3 text-slate-900 font-mono">PRD-R01</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-700">실습 코드</td>
                  <td className="p-3 text-slate-900 font-mono">EX-R01</td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-700">버전</td>
                  <td className="p-3 text-slate-900">1.0 (최종 구현 완료)</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-700">작성일</td>
                  <td className="p-3 text-slate-900">2026-08-27</td>
                </tr>
                <tr className="bg-slate-50">
                  <td className="p-3 font-semibold text-slate-700">대상 앱</td>
                  <td className="p-3 text-slate-900">화학시약 재고 및 안전 관리 대장 싱글 페이지 앱</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-slate-700">구현 환경</td>
                  <td className="p-3 text-slate-900">Google AI Studio Build (React SPA, 프론트엔드 단독)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 1 */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900 border-b pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span> 1. 배경 및 목적
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h5 className="font-bold text-xs text-slate-700 uppercase mb-1">현행 업무</h5>
                <p className="text-slate-600 text-xs">엑셀 스프레드시트 및 수기 장부를 통한 개별 실험실별 화학시약 파편화 관리</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h5 className="font-bold text-xs text-slate-700 uppercase mb-1">문제점</h5>
                <p className="text-slate-600 text-xs">유효기간 만료 시약 방치, 잔여량 누락, 위험물 분류별 분산 관리 미흡으로 인한 안전 취약성</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h5 className="font-bold text-xs text-slate-700 uppercase mb-1">목적</h5>
                <p className="text-slate-600 text-xs">80종 이상의 시약 데이터를 통합 관리하고, 잔여량 및 유효기간 임박 알림을 제공하여 실험실 안전 확보</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h5 className="font-bold text-xs text-slate-700 uppercase mb-1">성공 기준</h5>
                <p className="text-slate-600 text-xs">1. 80건 초기 데이터 완벽 로딩 및 검색 필터링<br/>2. CSV/XLSX 가져오기·내보내기<br/>3. 유효기간 만료 및 잔여량 실시간 시각화</p>
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900 border-b pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span> 3. 핵심 기능 (Functional Scope)
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 uppercase border-b">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">기능명</th>
                    <th className="p-3">설명</th>
                    <th className="p-3">우선순위</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3 font-mono font-bold">F-01</td>
                    <td className="p-3 font-bold">대시보드 분석</td>
                    <td className="p-3">총 시약 수, 유효기간 만료/임박, 위험물 분류 및 보관 온도별 현황 시각화</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold">Must</span></td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-3 font-mono font-bold">F-02</td>
                    <td className="p-3 font-bold">재고 관리 대장</td>
                    <td className="p-3">다중 조건 검색, 필터링, 정렬, 신규 등록, 수정, 삭제 및 잔여량 증감 처리</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold">Must</span></td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono font-bold">F-03</td>
                    <td className="p-3 font-bold">유효기간 및 안전 알림</td>
                    <td className="p-3">유효기간 경과 및 30일 이내 만료 시약 자동 경고 및 위험물별 보관 지침 제공</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold">Must</span></td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-3 font-mono font-bold">F-04</td>
                    <td className="p-3 font-bold">파일 가져오기/내보내기</td>
                    <td className="p-3">CSV 및 XLSX 파일 업로드 파싱, 텍스트 직접 붙여넣기 및 CSV 내보내기</td>
                    <td className="p-3"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold">Should</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 4 & 5 */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900 border-b pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span> 4. 데이터 명세 및 컬럼 정의
            </h4>
            <p className="text-xs text-slate-600">
              본 시스템은 <code>reagent_id</code>(시약ID), <code>reagent_name</code>(시약명), <code>cas_no</code>(CAS 번호), <code>hazard_class</code>(위험물 분류: 인화성/독성/부식성/산화성/해당없음), <code>storage_temp</code>(보관온도: RT/4℃/-20℃), <code>location</code>(보관위치: LAB-1, 2, 3), <code>init_qty</code>(최초입고량), <code>remain_qty</code>(잔여량), <code>qty_unit</code>(단위: g/mL), <code>receipt_date</code>(입고일), <code>expiry_date</code>(유효기간), <code>emp_name</code>(담당자), <code>remark</code>(비고)의 표준 스키마를 준수합니다.
            </p>
          </div>

          {/* Section 7 & 8 */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-slate-900 border-b pb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span> 7. 예외 처리 및 비범위 (Out of Scope)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <h5 className="font-bold text-slate-900">예외 처리 규칙</h5>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>필수 컬럼 누락 시 안내 메시지 출력</li>
                  <li>잔여량 결측치(null) 발생 시 별도 표기 및 집계 제외</li>
                  <li>LocalStorage 세션 저장으로 새로고침 시에도 데이터 유지</li>
                </ul>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <h5 className="font-bold text-slate-900">비범위 (Out of Scope)</h5>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>서버 데이터베이스 연동 (Build 모드 프론트엔드 단독)</li>
                  <li>실시간 푸시 알림 및 외부 LIMS 시스템 자동 연동</li>
                  <li>사내 결재선 전자서명 연동</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-medium transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
