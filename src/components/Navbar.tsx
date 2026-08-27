import React from 'react';
import { ActiveTab, Reagent } from '../types';
import { Beaker, BarChart3, AlertTriangle, Upload, FileText, Plus, Database, RefreshCw, LogOut, Settings, User } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  reagents: Reagent[];
  userEmail?: string | null;
  onOpenAddModal: () => void;
  onOpenImportModal: () => void;
  onOpenPrdModal: () => void;
  onOpenSupabaseConfig: () => void;
  onLogout: () => void;
  onResetData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  reagents,
  userEmail,
  onOpenAddModal,
  onOpenImportModal,
  onOpenPrdModal,
  onOpenSupabaseConfig,
  onLogout,
  onResetData,
}) => {
  // Calculate alerts count (expired or expiring within 30 days)
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const alertCount = reagents.filter(r => {
    if (!r.expiry_date) return false;
    return r.expiry_date <= thirtyDaysLater;
  }).length;

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-inner flex items-center justify-center">
              <Beaker className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                연구실 화학시약 재고 관리 시스템
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-normal border border-blue-500/30">
                  v1.0
                </span>
              </h1>
              <p className="text-xs text-slate-400">총 {reagents.length}개 시약 품목 관리 중</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-blue-400" />
              <span>대시보드</span>
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'inventory'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Database className="w-4 h-4 text-emerald-400" />
              <span>재고 목록 및 관리</span>
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors relative ${
                activeTab === 'alerts'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>유효기간 및 안전 알림</span>
              {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {alertCount}
                </span>
              )}
            </button>
          </nav>

          {/* Action Buttons & User Profile */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenAddModal}
              className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
              title="새 시약 등록"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">시약 등록</span>
            </button>

            <button
              onClick={onOpenImportModal}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              title="데이터 가져오기/내보내기"
            >
              <Upload className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">CSV/엑셀</span>
            </button>

            <button
              onClick={onOpenPrdModal}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              title="PRD 문서 보기"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">PRD</span>
            </button>

            <button
              onClick={onOpenSupabaseConfig}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="Supabase 설정"
            >
              <Settings className="w-4 h-4 text-emerald-400" />
            </button>

            <button
              onClick={() => {
                if (window.confirm('기본 샘플 데이터(80건)로 초기화하시겠습니까? (현재 수정 사항은 초기화됩니다)')) {
                  onResetData();
                }
              }}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="데이터 초기화"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* User Info & Logout */}
            <div className="hidden lg:flex items-center gap-2 pl-2 ml-2 border-l border-slate-800">
              <div className="text-right">
                <div className="text-xs font-medium text-slate-200 max-w-[150px] truncate" title={userEmail || ''}>
                  {userEmail || '사용자'}
                </div>
                <div className="text-[10px] text-emerald-400">인증됨 (Supabase)</div>
              </div>
              <button
                onClick={onLogout}
                className="p-2 bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-400 rounded-lg transition-colors border border-slate-700"
                title="로그아웃"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation bar & User status */}
        <div className="flex md:hidden py-2 border-t border-slate-800 items-center justify-between">
          <div className="flex space-x-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap ${
                activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-300 bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>대시보드</span>
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap ${
                activeTab === 'inventory' ? 'bg-blue-600 text-white' : 'text-slate-300 bg-slate-800'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>재고 목록</span>
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap relative ${
                activeTab === 'alerts' ? 'bg-blue-600 text-white' : 'text-slate-300 bg-slate-800'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>알림 ({alertCount})</span>
            </button>
          </div>
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            <button
              onClick={onLogout}
              className="p-1.5 bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-400 rounded transition-colors text-xs flex items-center gap-1"
              title="로그아웃"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>로그아웃</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
