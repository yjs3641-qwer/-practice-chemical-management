import React, { useState, useEffect } from 'react';
import { Reagent, ActiveTab } from './types';
import { INITIAL_REAGENTS } from './data/initialReagents';
import { getSupabaseClient } from './lib/supabase';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { InventoryTable } from './components/InventoryTable';
import { SafetyAlertsView } from './components/SafetyAlertsView';
import { ReagentModal } from './components/ReagentModal';
import { DispenseModal } from './components/DispenseModal';
import { ImportExportModal } from './components/ImportExportModal';
import { PrdModal } from './components/PrdModal';
import { AuthScreen } from './components/AuthScreen';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';

const STORAGE_KEY = 'lab_reagent_inventory_data_v1';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSupabaseConfigOpen, setIsSupabaseConfigOpen] = useState(false);

  const [reagents, setReagents] = useState<Reagent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load from localStorage', e);
    }
    return INITIAL_REAGENTS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingReagent, setEditingReagent] = useState<Reagent | null>(null);

  const [isDispenseModalOpen, setIsDispenseModalOpen] = useState(false);
  const [dispensingReagent, setDispensingReagent] = useState<Reagent | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPrdModalOpen, setIsPrdModalOpen] = useState(false);

  // Check Supabase Auth session on mount
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setAuthLoading(false);
      return;
    }

    client.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reagents));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [reagents]);

  // Handlers
  const handleSaveReagent = (reagent: Reagent, isEditing: boolean) => {
    if (isEditing) {
      setReagents(prev => prev.map(r => r.reagent_id === reagent.reagent_id ? reagent : r));
    } else {
      setReagents(prev => [reagent, ...prev]);
    }
  };

  const handleDeleteReagent = (reagentId: string) => {
    setReagents(prev => prev.filter(r => r.reagent_id !== reagentId));
  };

  const handleUpdateQuantity = (reagentId: string, newRemainQty: number, remarkNote?: string) => {
    setReagents(prev => prev.map(r => {
      if (r.reagent_id === reagentId) {
        return {
          ...r,
          remain_qty: newRemainQty,
          remark: remarkNote !== undefined ? remarkNote : r.remark,
        };
      }
      return r;
    }));
  };

  const handleImportData = (newReagents: Reagent[]) => {
    setReagents(newReagents);
  };

  const handleResetData = () => {
    setReagents(INITIAL_REAGENTS);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleLogout = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    setSession(null);
  };

  const handleExportCsv = () => {
    const headers = [
      'reagent_id', 'reagent_name', 'cas_no', 'hazard_class', 
      'storage_temp', 'location', 'init_qty', 'remain_qty', 
      'qty_unit', 'receipt_date', 'expiry_date', 'emp_name', 'remark'
    ];

    const csvRows = [
      headers.join(','),
      ...reagents.map(r => [
        r.reagent_id,
        `"${r.reagent_name}"`,
        r.cas_no,
        r.hazard_class,
        r.storage_temp,
        `"${r.location}"`,
        r.init_qty,
        r.remain_qty !== null ? r.remain_qty : '',
        r.qty_unit,
        r.receipt_date,
        r.expiry_date,
        `"${r.emp_name}"`,
        `"${r.remark || ''}"`
      ].join(','))
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `reagent_inventory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400">인증 상태 확인 중...</p>
        </div>
      </div>
    );
  }

  // If not logged in, show AuthScreen
  if (!session) {
    return (
      <>
        <AuthScreen
          onLoginSuccess={() => {
            const client = getSupabaseClient();
            client?.auth.getSession().then(({ data: { session } }) => {
              setSession(session);
            });
          }}
          onOpenConfig={() => setIsSupabaseConfigOpen(true)}
        />
        <SupabaseConfigModal
          isOpen={isSupabaseConfigOpen}
          onClose={() => setIsSupabaseConfigOpen(false)}
          onConfigured={() => {
            setIsSupabaseConfigOpen(false);
            const client = getSupabaseClient();
            client?.auth.getSession().then(({ data: { session } }) => {
              setSession(session);
            });
          }}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        reagents={reagents}
        userEmail={session?.user?.email}
        onOpenAddModal={() => {
          setEditingReagent(null);
          setIsAddModalOpen(true);
        }}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onOpenPrdModal={() => setIsPrdModalOpen(true)}
        onOpenSupabaseConfig={() => setIsSupabaseConfigOpen(true)}
        onLogout={handleLogout}
        onResetData={handleResetData}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard reagents={reagents} setActiveTab={setActiveTab} />
        )}

        {activeTab === 'inventory' && (
          <InventoryTable
            reagents={reagents}
            onAddReagent={() => {
              setEditingReagent(null);
              setIsAddModalOpen(true);
            }}
            onEditReagent={(r) => {
              setEditingReagent(r);
              setIsAddModalOpen(true);
            }}
            onDeleteReagent={handleDeleteReagent}
            onQuickDispense={(r) => {
              setDispensingReagent(r);
              setIsDispenseModalOpen(true);
            }}
            onExportCsv={handleExportCsv}
          />
        )}

        {activeTab === 'alerts' && (
          <SafetyAlertsView
            reagents={reagents}
            onEditReagent={(r) => {
              setEditingReagent(r);
              setIsAddModalOpen(true);
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-slate-300">연구실 화학시약 재고 및 안전 관리 시스템</p>
            <p className="mt-0.5">Supabase Auth 인증 연동 완료 ({session?.user?.email})</p>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsPrdModalOpen(true)} className="hover:text-white transition-colors">
              PRD 문서 확인
            </button>
            <button onClick={() => setIsSupabaseConfigOpen(true)} className="hover:text-white transition-colors text-emerald-400">
              Supabase 설정
            </button>
            <button onClick={handleLogout} className="hover:text-rose-400 transition-colors">
              로그아웃
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ReagentModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingReagent(null);
        }}
        onSave={handleSaveReagent}
        initialData={editingReagent}
        existingIds={reagents.map(r => r.reagent_id)}
      />

      <DispenseModal
        isOpen={isDispenseModalOpen}
        onClose={() => {
          setIsDispenseModalOpen(false);
          setDispensingReagent(null);
        }}
        reagent={dispensingReagent}
        onUpdateQuantity={handleUpdateQuantity}
      />

      <ImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportData={handleImportData}
        currentReagents={reagents}
      />

      <PrdModal
        isOpen={isPrdModalOpen}
        onClose={() => setIsPrdModalOpen(false)}
      />

      <SupabaseConfigModal
        isOpen={isSupabaseConfigOpen}
        onClose={() => setIsSupabaseConfigOpen(false)}
        onConfigured={() => {
          setIsSupabaseConfigOpen(false);
          const client = getSupabaseClient();
          client?.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
          });
        }}
      />
    </div>
  );
}
