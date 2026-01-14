import React, { useState } from 'react';

interface VectorViewProps {
  svgContent: string;
}

export const VectorView: React.FC<VectorViewProps> = ({ svgContent }) => {
  const [visibleLayers, setVisibleLayers] = useState({
    graphic: true,
    dimension: true,
    text: true,
    callout: true,
    frame: true
  });

  const toggleLayer = (layer: keyof typeof visibleLayers) => {
    setVisibleLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const generateLayerStyles = () => {
    return Object.entries(visibleLayers)
      .map(([layer, isVisible]) => `
        #layer-${layer} { 
          display: ${isVisible ? 'inline' : 'none'} !important; 
          transition: opacity 0.3s ease;
        }
      `).join('\n');
  };

  const processedSvg = svgContent
    .replace(/width="[^"]*"/, 'width="100%"')
    .replace(/height="[^"]*"/, 'height="100%"')
    .replace(/<svg/, `<svg className="w-full h-full" style="background: transparent;"`);

  return (
    <div className="flex flex-col gap-4 h-full text-black" style={{ fontSize: '10pt', fontFamily: '"Times New Roman", Times, serif' }}>
      <div className="flex flex-wrap gap-2 p-3 bg-white border border-black rounded-xl shadow-sm">
        <span className="text-[10pt] font-bold text-black uppercase tracking-widest w-full mb-1 ml-1 border-b border-black pb-1">Управление слоями</span>
        {(Object.keys(visibleLayers) as Array<keyof typeof visibleLayers>).map(layer => (
          <button
            key={layer}
            onClick={() => toggleLayer(layer)}
            className={`px-3 py-1.5 rounded-lg font-bold uppercase transition-all flex items-center gap-2 border ${
              visibleLayers[layer] 
                ? 'bg-black text-white border-black' 
                : 'bg-white border-zinc-300 text-black'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${visibleLayers[layer] ? 'bg-white' : 'bg-black'}`}></div>
            {layer === 'graphic' ? 'Графика' : 
             layer === 'dimension' ? 'Размеры' : 
             layer === 'text' ? 'Текст' : 
             layer === 'callout' ? 'Выноски' : 'Рамка'}
          </button>
        ))}
      </div>

      <div className="border border-black rounded-2xl bg-white blueprint-grid relative p-8 flex-1 flex items-center justify-center overflow-hidden min-h-[500px] shadow-sm">
        <style>{generateLayerStyles()}</style>
        <div 
          className="w-full h-full max-h-[700px] flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: processedSvg }} 
        />
        
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button 
            onClick={() => {
              const blob = new Blob([svgContent], {type: 'image/svg+xml'});
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'vector-blueprint-layers.svg';
              a.click();
            }}
            className="bg-black hover:bg-zinc-800 text-white px-4 py-2 rounded-xl font-bold border border-black transition-all flex items-center gap-2 shadow-sm"
          >
            Экспорт SVG
          </button>
        </div>
      </div>
    </div>
  );
};