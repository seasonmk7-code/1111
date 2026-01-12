
import React, { useState } from 'react';
import { ExtractionResult, ClassroomSummary } from '../types';

interface ResultCardProps {
  result: ExtractionResult;
  onDelete: (id: string) => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, onDelete }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const getTemplateMessage = (summary: ClassroomSummary) => {
    return `${summary.pa} 老师，明天 ${summary.classroom} 有多少个小朋友呀`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8 transition-all hover:shadow-md">
      <div className="md:flex">
        {/* Left: Image Preview */}
        <div className="md:w-1/3 bg-slate-50 relative group">
          <img 
            src={result.imageUrl} 
            alt="Source" 
            className="w-full h-48 md:h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button 
              onClick={() => window.open(result.imageUrl, '_blank')}
              className="px-4 py-2 bg-white text-slate-900 rounded-lg text-sm font-semibold hover:bg-slate-100"
            >
              查看大图
            </button>
          </div>
        </div>

        {/* Right: Data and Templates */}
        <div className="md:w-2/3 p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">处理结果</h3>
              <p className="text-sm text-slate-500">{new Date(result.timestamp).toLocaleString()}</p>
            </div>
            <button 
              onClick={() => onDelete(result.id)}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Table of "Alive" Students */}
          <div className="mb-8">
            <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">Alive 记录明细</h4>
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">PA 老师</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">教室</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">级别 (Level)</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">状态</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {result.records.length > 0 ? (
                    result.records.map((record, index) => (
                      <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 text-sm text-slate-900 whitespace-nowrap">{record.pa}</td>
                        <td className="px-4 py-3 text-sm text-slate-900 whitespace-nowrap">{record.classroom}</td>
                        <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{record.level || '未指定'}</td>
                        <td className="px-4 py-3 text-sm whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                            Alive
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-sm text-slate-400 text-center">未发现状态为 "Alive" 的记录</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Generated Templates */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">生成的消息模板</h4>
            <div className="space-y-3">
              {result.summaries.map((summary, idx) => {
                const message = getTemplateMessage(summary);
                const uniqueId = `${result.id}-msg-${idx}`;
                return (
                  <div key={idx} className="flex items-center space-x-3 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                    <p className="flex-1 text-sm font-medium text-slate-800">
                      {message}
                    </p>
                    <button 
                      onClick={() => copyToClipboard(message, uniqueId)}
                      className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                        copied === uniqueId 
                          ? 'bg-green-600 text-white' 
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {copied === uniqueId ? (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span>已复制</span>
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                            <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                          </svg>
                          <span>复制</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
              {result.summaries.length === 0 && (
                <p className="text-sm text-slate-400 italic">暂无有效统计数据生成模板</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
