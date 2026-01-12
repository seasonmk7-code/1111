
import React, { useState, useCallback, useRef } from 'react';
import Header from './components/Header';
import ResultCard from './components/ResultCard';
import { ExtractionResult, ExtractionRecord, ClassroomSummary } from './types';
import { processImageWithGemini } from './services/geminiService';

const App: React.FC = () => {
  const [results, setResults] = useState<ExtractionResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    try {
      // 1. Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const base64Image = await base64Promise;

      // 2. Call Gemini
      const geminiData = await processImageWithGemini(base64Image);

      // 3. Process records (Filtering is done in Gemini prompt, but extra check here)
      const aliveRecords = geminiData.records.filter(r => 
        r.ta?.toLowerCase().includes('alive') || r.ta === 'Alive'
      );

      // 4. Group for summaries
      const summaryMap = new Map<string, ClassroomSummary>();
      aliveRecords.forEach(record => {
        const key = `${record.pa}-${record.classroom}`;
        if (summaryMap.has(key)) {
          summaryMap.get(key)!.count += 1;
        } else {
          summaryMap.set(key, { pa: record.pa, classroom: record.classroom, count: 1 });
        }
      });

      const summaries = Array.from(summaryMap.values());

      // 5. Save result
      const newResult: ExtractionResult = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        imageUrl: base64Image,
        records: aliveRecords,
        summaries: summaries,
      };

      setResults(prev => [newResult, ...prev]);
    } catch (err) {
      console.error(err);
      setError("处理图片时发生错误，请重试。请确保图片清晰且包含表格。");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteResult = useCallback((id: string) => {
    setResults(prev => prev.filter(r => r.id !== id));
  }, []);

  return (
    <div className="min-h-screen pb-20">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center mb-12 transition-all hover:border-indigo-400 group relative">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            disabled={isProcessing}
          />
          <div className="flex flex-col items-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${isProcessing ? 'bg-slate-100' : 'bg-indigo-50 group-hover:bg-indigo-100'}`}>
              {isProcessing ? (
                <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              {isProcessing ? '正在识别表格中...' : '上传名单图片'}
            </h2>
            <p className="text-slate-500 max-w-sm mx-auto">
              拖拽或点击上传包含 'TA' 列的考勤表。我们将自动提取所有状态为 'Alive' 的数据并生成询问话术。
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Results List */}
        <div className="space-y-6">
          {results.length > 0 ? (
            results.map((result) => (
              <ResultCard 
                key={result.id} 
                result={result} 
                onDelete={deleteResult}
              />
            ))
          ) : !isProcessing && (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-50 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">暂无处理记录</h3>
              <p className="text-slate-500">上传一张图片开始处理</p>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button for Mobile */}
      <div className="fixed bottom-8 right-8 z-40 sm:hidden">
        <label className="flex items-center justify-center w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg cursor-pointer hover:bg-indigo-700 transition-colors">
          <input 
            type="file" 
            onChange={handleFileUpload} 
            accept="image/*" 
            className="hidden" 
            disabled={isProcessing}
          />
          {isProcessing ? (
            <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          )}
        </label>
      </div>
    </div>
  );
};

export default App;
