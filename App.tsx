
import React, { useState } from 'react';
import { processBlueprint } from './services/geminiService';
import { DrawingSegment, ProcessingResult, ProcessStatus } from './types';
import { BlueprintViewer } from './components/BlueprintViewer';
import { VectorView } from './components/VectorView';

// @ts-ignore
const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

function App() {
  const [status, setStatus] = useState<ProcessStatus>(ProcessStatus.IDLE);
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [activeTab, setActiveTab] = useState<'original' | 'vector'>('original');
  const [filterType, setFilterType] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus(ProcessStatus.LOADING_PDF);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);
      
      const viewport = page.getViewport({ scale: 2.5 }); 
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        await page.render({ canvasContext: context, viewport }).promise;
        const base64Image = canvas.toDataURL('image/jpeg', 0.9);
        setImage(base64Image);
        
        setStatus(ProcessStatus.SEGMENTING);
        const processingResult = await processBlueprint(base64Image.split(',')[1]);
        setResult(processingResult);
        setStatus(ProcessStatus.COMPLETED);
      }
    } catch (error) {
      console.error(error);
      setStatus(ProcessStatus.ERROR);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 text-black" style={{ fontSize: '10px' }}>
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
            Docling <span className="text-black">Vectorize</span>
          </h1>
          <p className="text-black opacity-70">Система декомпозиции и векторизации чертежей формата A4.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <label className="cursor-pointer bg-black hover:bg-zinc-800 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
            Загрузить PDF (A4)
            <input type="file" accept="application/pdf" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      </header>

      {status !== ProcessStatus.IDLE && status !== ProcessStatus.COMPLETED && status !== ProcessStatus.ERROR && (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 flex flex-col items-center justify-center space-y-6 shadow-sm">
          <div className="flex space-x-2">
            <div className="w-3 h-3 bg-black rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-black rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-black rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold mb-1">Docling Engine в работе</p>
            <p className="font-bold">
              {status === ProcessStatus.LOADING_PDF ? "Распознавание структуры PDF..." : "Декомпозиция на примитивы и векторизация..."}
            </p>
          </div>
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
                <button 
                  onClick={() => setActiveTab('original')}
                  className={`px-5 py-2 rounded-lg font-bold transition-all ${activeTab === 'original' ? 'bg-black text-white shadow-md' : 'text-zinc-500 hover:text-black'}`}
                >
                  Декомпозиция
                </button>
                <button 
                  onClick={() => setActiveTab('vector')}
                  className={`px-5 py-2 rounded-lg font-bold transition-all ${activeTab === 'vector' ? 'bg-black text-white shadow-md' : 'text-zinc-500 hover:text-black'}`}
                >
                  Векторный SVG
                </button>
              </div>
            </div>

            {activeTab === 'original' ? (
              <BlueprintViewer image={image!} segments={result.segments} activeType={filterType} />
            ) : (
              <VectorView svgContent={result.vectorSvg} />
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 h-[600px] flex flex-col shadow-lg">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>
                Составные части
              </h2>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {['all', 'dimension', 'text', 'graphic', 'frame'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type === 'all' ? null : type)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                      (filterType === type || (filterType === null && type === 'all'))
                        ? 'bg-black border-black text-white'
                        : 'bg-slate-50 border-slate-200 text-zinc-500 hover:border-black hover:text-black'
                    }`}
                  >
                    {type === 'all' ? 'Все' : type}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {result.segments
                  .filter(s => !filterType || s.type === filterType)
                  .map(seg => (
                    <div 
                      key={seg.id}
                      className="bg-slate-50 border border-slate-100 p-3 rounded-xl hover:border-black transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-black opacity-60">{seg.type}</span>
                        <span className="text-zinc-400 text-[9px] font-mono">ID: {seg.id.slice(0,4)}</span>
                      </div>
                      <p className="font-bold leading-tight">
                        {seg.content || "Без описания"}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
            
            <div className="bg-zinc-100 border border-zinc-200 rounded-2xl p-5">
              <h3 className="text-[10px] font-bold uppercase tracking-widest mb-2">Резюме анализа</h3>
              <p className="leading-relaxed italic">{result.summary}</p>
            </div>
          </div>
        </div>
      )}

      {status === ProcessStatus.IDLE && (
        <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-slate-200 rounded-[2.5rem] bg-white shadow-sm">
          <div className="w-20 h-20 bg-zinc-100 flex items-center justify-center rounded-full mb-6">
            <svg className="w-10 h-10 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          </div>
          <h3 className="text-xl font-bold mb-2">Загрузите отсканированный чертеж</h3>
          <p className="text-zinc-500 text-center max-w-xs">Docling автоматически разделит его на текст, размеры и графику, сформировав векторный файл.</p>
        </div>
      )}
    </div>
  );
}

export default App;