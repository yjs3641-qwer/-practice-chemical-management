import React, { useState } from 'react';
import { Reagent } from '../types';
import { X, Upload, FileSpreadsheet, Download, Check, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportData: (newReagents: Reagent[]) => void;
  currentReagents: Reagent[];
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  onImportData,
  currentReagents,
}) => {
  const [pastedText, setPastedText] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  // Handle CSV Export
  const handleExportCsv = () => {
    const headers = [
      'reagent_id', 'reagent_name', 'cas_no', 'hazard_class', 
      'storage_temp', 'location', 'init_qty', 'remain_qty', 
      'qty_unit', 'receipt_date', 'expiry_date', 'emp_name', 'remark'
    ];

    const csvRows = [
      headers.join(','),
      ...currentReagents.map(r => [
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

  // Handle File Upload (CSV or XLSX)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setSuccessMsg('');

    const fileExt = file.name.split('.').pop()?.toLowerCase();

    if (fileExt === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processParsedRows(results.data);
        },
        error: (err) => {
          setErrorMsg(`CSV 파싱 오류: ${err.message}`);
        }
      });
    } else if (fileExt === 'xlsx' || fileExt === 'xls') {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const workbook = XLSX.read(bstr, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          processParsedRows(jsonData);
        } catch (err: any) {
          setErrorMsg(`엑셀 파일 파싱 오류: ${err.message}`);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setErrorMsg('지원하지 않는 파일 형식입니다. CSV 또는 XLSX 파일을 업로드해주세요.');
    }
  };

  // Process rows into Reagent objects
  const processParsedRows = (rows: any[]) => {
    try {
      const parsed: Reagent[] = rows.map((row, idx) => {
        // Handle flexible header naming or standard naming
        const reagent_id = String(row.reagent_id || row['시약ID'] || row['ID'] || `RG-${String(idx + 1).padStart(3, '0')}`);
        const reagent_name = String(row.reagent_name || row['시약명'] || row['Name'] || '미지정 시약');
        const cas_no = String(row.cas_no || row['CAS번호'] || row['CAS No'] || '900-0');
        const hazard_class = String(row.hazard_class || row['위험물분류'] || row['위험성'] || '해당없음');
        const storage_temp = String(row.storage_temp || row['보관온도'] || 'RT');
        const location = String(row.location || row['보관위치'] || row['위치'] || 'LAB-1 A-01');
        
        const init_qty = parseFloat(row.init_qty || row['최초입고량'] || row['입고량'] || '100') || 100;
        const remainVal = row.remain_qty !== undefined ? row.remain_qty : (row['잔여량'] !== undefined ? row['잔여량'] : '');
        const remain_qty = remainVal === '' || remainVal === '-' || remainVal === 'N/A' || remainVal === null ? null : parseFloat(remainVal);
        
        const qty_unit = String(row.qty_unit || row['단위'] || 'mL');
        const receipt_date = String(row.receipt_date || row['입고일'] || new Date().toISOString().split('T')[0]);
        const expiry_date = String(row.expiry_date || row['유효기간'] || '');
        const emp_name = String(row.emp_name || row['담당자'] || '담당자');
        const remark = String(row.remark || row['비고'] || '');

        return {
          reagent_id,
          reagent_name,
          cas_no,
          hazard_class,
          storage_temp,
          location,
          init_qty,
          remain_qty,
          qty_unit,
          receipt_date,
          expiry_date,
          emp_name,
          remark,
        };
      });

      if (parsed.length === 0) {
        setErrorMsg('파싱된 데이터가 없습니다.');
        return;
      }

      onImportData(parsed);
      setSuccessMsg(`성공적으로 ${parsed.length}건의 시약 데이터를 불러왔습니다!`);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(`데이터 변환 중 오류 발생: ${err.message}`);
    }
  };

  // Handle Text Paste
  const handlePasteImport = () => {
    if (!pastedText.trim()) {
      setErrorMsg('붙여넣을 텍스트 데이터가 없습니다.');
      return;
    }

    Papa.parse(pastedText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        processParsedRows(results.data);
      },
      error: (err) => {
        setErrorMsg(`텍스트 파싱 오류: ${err.message}`);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold">데이터 가져오기 및 내보내기</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {errorMsg && (
            <div className="p-3 bg-rose-50 text-rose-700 text-sm rounded-xl border border-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl border border-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Export Section */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-900 text-sm">현재 재고 데이터 내보내기 (Export)</h4>
            <p className="text-xs text-slate-500">현재 관리중인 모든 화학시약 재고 데이터를 CSV 파일로 다운로드합니다.</p>
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm mt-2"
            >
              <Download className="w-4 h-4" />
              <span>CSV 파일 다운로드</span>
            </button>
          </div>

          {/* File Upload Section */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">파일 업로드 (CSV / XLSX)</h4>
            <p className="text-xs text-slate-500">표준 헤더(reagent_id, reagent_name, cas_no, hazard_class 등)가 포함된 파일을 업로드하세요.</p>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-6 cursor-pointer bg-white transition-colors">
              <Upload className="w-8 h-8 text-blue-500 mb-2" />
              <span className="text-sm font-medium text-slate-700">컴퓨터에서 파일 선택 (클릭 또는 드래그)</span>
              <span className="text-xs text-slate-400 mt-1">지원 형식: .csv, .xlsx, .xls</span>
              <input type="file" accept=".csv, .xlsx, .xls" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          {/* Text Paste Section */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-sm">CSV 텍스트 직접 붙여넣기</h4>
            <textarea
              rows={4}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="reagent_id,reagent_name,cas_no,hazard_class... 형태의 CSV 내용을 붙여넣으세요."
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handlePasteImport}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
            >
              붙여넣은 텍스트 파싱 및 반영
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
