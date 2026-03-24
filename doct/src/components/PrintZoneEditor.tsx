/**
 * PrintZoneEditor — Visual print zone editor with draggable/resizable dashed boxes
 * Used by manufacturer to define print areas on product images.
 * The zones are stored as percentage-based positions relative to the image container.
 * Each zone can be mapped to a specific image (e.g. front photo, back photo).
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { Plus, Trash2, Move, Maximize2, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface PrintZoneData {
  name: string;
  width: number;   // mm
  height: number;  // mm
  x: number;       // % left position on preview
  y: number;       // % top position on preview
  widthPct: number; // % width on preview
  heightPct: number; // % height on preview
  imageIndex?: number; // index into images[] for this zone's photo
}

interface PrintZoneEditorProps {
  image: string;
  images?: string[];  // all uploaded images
  zones: PrintZoneData[];
  onZonesChange: (zones: PrintZoneData[]) => void;
  readOnly?: boolean;
}

type DragMode = 'move' | 'resize-br' | 'resize-bl' | 'resize-tr' | 'resize-tl' | 'resize-r' | 'resize-b' | 'resize-l' | 'resize-t' | null;

const ZONE_COLORS = [
  { border: 'rgba(26, 39, 68, 0.7)', bg: 'rgba(26, 39, 68, 0.08)', label: '#1a2744' },
  { border: 'rgba(220, 38, 38, 0.7)', bg: 'rgba(220, 38, 38, 0.08)', label: '#dc2626' },
  { border: 'rgba(22, 163, 74, 0.7)', bg: 'rgba(22, 163, 74, 0.08)', label: '#16a34a' },
  { border: 'rgba(234, 179, 8, 0.7)', bg: 'rgba(234, 179, 8, 0.08)', label: '#eab308' },
];

export default function PrintZoneEditor({ image, images, zones, onZonesChange, readOnly = false }: PrintZoneEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [dragMode, setDragMode] = useState<DragMode>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, zoneX: 0, zoneY: 0, zoneW: 0, zoneH: 0 });

  // Determine which image to show based on active zone's imageIndex
  const allImages = images && images.length > 0 ? images : [image];
  const activeZone = zones[activeZoneIdx];
  const currentImageIndex = activeZone?.imageIndex ?? 0;
  const currentImage = allImages[currentImageIndex] || allImages[0] || image;

  const getColor = (i: number) => ZONE_COLORS[i % ZONE_COLORS.length];

  const handleMouseDown = useCallback((e: React.MouseEvent, idx: number, mode: DragMode) => {
    if (readOnly) return;
    e.preventDefault();
    e.stopPropagation();
    setActiveZoneIdx(idx);
    setDragMode(mode);
    const zone = zones[idx];
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      zoneX: zone.x,
      zoneY: zone.y,
      zoneW: zone.widthPct,
      zoneH: zone.heightPct,
    });
  }, [zones, readOnly]);

  useEffect(() => {
    if (!dragMode) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dx = ((e.clientX - dragStart.x) / rect.width) * 100;
      const dy = ((e.clientY - dragStart.y) / rect.height) * 100;

      const updated = [...zones];
      const z = { ...updated[activeZoneIdx] };

      if (dragMode === 'move') {
        z.x = Math.max(0, Math.min(100 - z.widthPct, dragStart.zoneX + dx));
        z.y = Math.max(0, Math.min(100 - z.heightPct, dragStart.zoneY + dy));
      } else if (dragMode === 'resize-br') {
        z.widthPct = Math.max(10, Math.min(100 - z.x, dragStart.zoneW + dx));
        z.heightPct = Math.max(10, Math.min(100 - z.y, dragStart.zoneH + dy));
      } else if (dragMode === 'resize-r') {
        z.widthPct = Math.max(10, Math.min(100 - z.x, dragStart.zoneW + dx));
      } else if (dragMode === 'resize-b') {
        z.heightPct = Math.max(10, Math.min(100 - z.y, dragStart.zoneH + dy));
      } else if (dragMode === 'resize-l') {
        const newX = Math.max(0, dragStart.zoneX + dx);
        const newW = dragStart.zoneW - (newX - dragStart.zoneX);
        if (newW >= 10) { z.x = newX; z.widthPct = newW; }
      } else if (dragMode === 'resize-t') {
        const newY = Math.max(0, dragStart.zoneY + dy);
        const newH = dragStart.zoneH - (newY - dragStart.zoneY);
        if (newH >= 10) { z.y = newY; z.heightPct = newH; }
      } else if (dragMode === 'resize-tl') {
        const newX = Math.max(0, dragStart.zoneX + dx);
        const newY = Math.max(0, dragStart.zoneY + dy);
        const newW = dragStart.zoneW - (newX - dragStart.zoneX);
        const newH = dragStart.zoneH - (newY - dragStart.zoneY);
        if (newW >= 10 && newH >= 10) { z.x = newX; z.y = newY; z.widthPct = newW; z.heightPct = newH; }
      } else if (dragMode === 'resize-tr') {
        const newY = Math.max(0, dragStart.zoneY + dy);
        const newW = Math.max(10, Math.min(100 - z.x, dragStart.zoneW + dx));
        const newH = dragStart.zoneH - (newY - dragStart.zoneY);
        if (newH >= 10) { z.y = newY; z.widthPct = newW; z.heightPct = newH; }
      } else if (dragMode === 'resize-bl') {
        const newX = Math.max(0, dragStart.zoneX + dx);
        const newW = dragStart.zoneW - (newX - dragStart.zoneX);
        const newH = Math.max(10, Math.min(100 - z.y, dragStart.zoneH + dy));
        if (newW >= 10) { z.x = newX; z.widthPct = newW; z.heightPct = newH; }
      }

      updated[activeZoneIdx] = z;
      onZonesChange(updated);
    };

    const handleMouseUp = () => setDragMode(null);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragMode, dragStart, activeZoneIdx, zones, onZonesChange]);

  const addZone = () => {
    onZonesChange([...zones, { name: '', width: 100, height: 100, x: 20, y: 20, widthPct: 40, heightPct: 40, imageIndex: 0 }]);
    setActiveZoneIdx(zones.length);
  };

  const removeZone = (i: number) => {
    if (zones.length <= 1) return;
    const updated = zones.filter((_, idx) => idx !== i);
    onZonesChange(updated);
    setActiveZoneIdx(Math.min(activeZoneIdx, updated.length - 1));
  };

  const updateZoneField = (i: number, field: keyof PrintZoneData, value: string | number) => {
    const updated = zones.map((z, idx) => idx === i ? { ...z, [field]: value } : z);
    onZonesChange(updated);
  };

  // Only show zones that belong to the current image
  const zonesOnCurrentImage = zones.map((z, i) => ({ zone: z, idx: i }))
    .filter(({ zone }) => (zone.imageIndex ?? 0) === currentImageIndex);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">印製區域設定</label>
        {!readOnly && (
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={addZone}>
            <Plus className="w-3 h-3" /> 新增區域
          </Button>
        )}
      </div>

      {/* Image thumbnail selector — show when multiple images */}
      {allImages.length > 1 && (
        <div>
          <p className="text-[10px] text-muted-foreground mb-1.5">目前顯示的照片（點擊切換）</p>
          <div className="flex gap-2">
            {allImages.map((img, i) => {
              const zoneCount = zones.filter(z => (z.imageIndex ?? 0) === i).length;
              return (
                <button
                  key={i}
                  onClick={() => {
                    // Find first zone mapped to this image, or just show the image
                    const firstZone = zones.findIndex(z => (z.imageIndex ?? 0) === i);
                    if (firstZone >= 0) setActiveZoneIdx(firstZone);
                    // If no zone mapped, we still want to show this image — create a temporary view
                    // by setting active zone to one that has this imageIndex, or just the first zone
                  }}
                  className={`relative rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                    currentImageIndex === i ? 'border-navy ring-2 ring-navy/20' : 'border-border/60 hover:border-navy/30'
                  }`}
                  style={{ width: '64px', height: '64px' }}
                >
                  <img src={img} alt={`照片 ${i + 1}`} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] text-center py-0.5">
                    照片 {i + 1}
                  </span>
                  {zoneCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-navy text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center">
                      {zoneCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Visual Editor */}
      <div className="bg-[#f0f0f0] rounded-xl p-4">
        <div className="flex items-start gap-4">
          {/* Image with overlay zones */}
          <div
            ref={containerRef}
            className="relative flex-1 select-none"
            style={{ cursor: dragMode === 'move' ? 'grabbing' : 'default' }}
          >
            <img
              src={currentImage}
              alt="素體照片"
              className="w-full rounded-lg"
              draggable={false}
              onDragStart={e => e.preventDefault()}
            />
            {/* Render only zones belonging to this image */}
            {zonesOnCurrentImage.map(({ zone, idx }) => {
              const color = getColor(idx);
              const isActive = activeZoneIdx === idx;
              return (
                <div
                  key={idx}
                  className="absolute"
                  style={{
                    left: `${zone.x}%`,
                    top: `${zone.y}%`,
                    width: `${zone.widthPct}%`,
                    height: `${zone.heightPct}%`,
                    border: `2px dashed ${color.border}`,
                    backgroundColor: isActive ? color.bg : 'transparent',
                    zIndex: isActive ? 10 : 5,
                    transition: dragMode ? 'none' : 'background-color 0.2s',
                  }}
                  onMouseDown={e => handleMouseDown(e, idx, 'move')}
                  onClick={e => { e.stopPropagation(); setActiveZoneIdx(idx); }}
                >
                  {/* Zone label */}
                  <span
                    className="absolute -top-5 left-0 text-[9px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap"
                    style={{ backgroundColor: color.border, color: '#fff' }}
                  >
                    {zone.name || `區域 ${idx + 1}`} {zone.width}×{zone.height}mm
                  </span>

                  {/* Move icon center */}
                  {!readOnly && isActive && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Move className="w-5 h-5 opacity-30" style={{ color: color.label }} />
                    </div>
                  )}

                  {/* Resize handles (only for active zone) */}
                  {!readOnly && isActive && (
                    <>
                      {/* Corners */}
                      <div className="absolute -top-1 -left-1 w-3 h-3 rounded-full cursor-nw-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-tl')} />
                      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full cursor-ne-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-tr')} />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 rounded-full cursor-sw-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-bl')} />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full cursor-se-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-br')} />
                      {/* Edges */}
                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-2 rounded-full cursor-n-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-t')} />
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 rounded-full cursor-s-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-b')} />
                      <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-6 rounded-full cursor-w-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-l')} />
                      <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-6 rounded-full cursor-e-resize" style={{ backgroundColor: color.border }} onMouseDown={e => handleMouseDown(e, idx, 'resize-r')} />
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Zone tabs on the side */}
          <div className="flex flex-col gap-1.5 flex-shrink-0" style={{ minWidth: '80px' }}>
            {zones.map((z, i) => {
              const color = getColor(i);
              const isOnCurrentImage = (z.imageIndex ?? 0) === currentImageIndex;
              return (
                <button
                  key={i}
                  onClick={() => setActiveZoneIdx(i)}
                  className={`text-left px-2 py-1.5 rounded-md text-[10px] font-medium transition-all border ${
                    activeZoneIdx === i ? 'shadow-sm' : 'border-transparent opacity-60 hover:opacity-100'
                  } ${!isOnCurrentImage ? 'opacity-30' : ''}`}
                  style={{
                    borderColor: activeZoneIdx === i ? color.border : 'transparent',
                    backgroundColor: activeZoneIdx === i ? color.bg : 'transparent',
                    color: color.label,
                  }}
                >
                  {z.name || `區域 ${i + 1}`}
                  {allImages.length > 1 && (
                    <span className="block text-[8px] opacity-60">照片 {(z.imageIndex ?? 0) + 1}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Zone detail inputs */}
      <div className="space-y-2">
        {zones.map((z, i) => {
          const color = getColor(i);
          const isActive = activeZoneIdx === i;
          return (
            <div
              key={i}
              className={`p-3 rounded-lg border transition-all cursor-pointer ${
                isActive ? 'border-navy/30 bg-[#fafaf8] shadow-sm' : 'border-border/40 bg-white hover:bg-[#fafaf8]'
              }`}
              onClick={() => setActiveZoneIdx(i)}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color.border }} />
                <span className="text-xs font-medium flex-1">{z.name || `區域 ${i + 1}`}</span>
                {!readOnly && zones.length > 1 && (
                  <button onClick={e => { e.stopPropagation(); removeZone(i); }} className="text-red-400 hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-5 gap-2">
                <div className="col-span-1">
                  <label className="text-[9px] text-muted-foreground block mb-0.5">名稱 *</label>
                  <input
                    className="w-full border border-border rounded px-2 py-1 text-xs"
                    value={z.name}
                    onChange={e => updateZoneField(i, 'name', e.target.value)}
                    placeholder="正面"
                    readOnly={readOnly}
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground block mb-0.5">寬 (mm)</label>
                  <input
                    type="number"
                    className="w-full border border-border rounded px-2 py-1 text-xs"
                    value={z.width}
                    onChange={e => updateZoneField(i, 'width', Number(e.target.value))}
                    readOnly={readOnly}
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground block mb-0.5">高 (mm)</label>
                  <input
                    type="number"
                    className="w-full border border-border rounded px-2 py-1 text-xs"
                    value={z.height}
                    onChange={e => updateZoneField(i, 'height', Number(e.target.value))}
                    readOnly={readOnly}
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground block mb-0.5">X 位置 %</label>
                  <input
                    type="number"
                    className="w-full border border-border rounded px-2 py-1 text-xs bg-muted/30"
                    value={Math.round(z.x)}
                    readOnly
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground block mb-0.5">Y 位置 %</label>
                  <input
                    type="number"
                    className="w-full border border-border rounded px-2 py-1 text-xs bg-muted/30"
                    value={Math.round(z.y)}
                    readOnly
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-1.5">
                <div>
                  <label className="text-[9px] text-muted-foreground block mb-0.5">寬度比例 %</label>
                  <input
                    type="number"
                    className="w-full border border-border rounded px-2 py-1 text-xs bg-muted/30"
                    value={Math.round(z.widthPct)}
                    readOnly
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground block mb-0.5">高度比例 %</label>
                  <input
                    type="number"
                    className="w-full border border-border rounded px-2 py-1 text-xs bg-muted/30"
                    value={Math.round(z.heightPct)}
                    readOnly
                  />
                </div>
              </div>

              {/* Image mapping selector — only show when multiple images available */}
              {allImages.length > 1 && !readOnly && (
                <div className="mt-2">
                  <label className="text-[9px] text-muted-foreground block mb-1">
                    <ImageIcon className="w-3 h-3 inline mr-0.5" />
                    對應照片
                  </label>
                  <div className="flex gap-1.5">
                    {allImages.map((img, imgIdx) => (
                      <button
                        key={imgIdx}
                        onClick={e => {
                          e.stopPropagation();
                          updateZoneField(i, 'imageIndex', imgIdx);
                        }}
                        className={`relative rounded-md overflow-hidden border-2 transition-all flex-shrink-0 ${
                          (z.imageIndex ?? 0) === imgIdx
                            ? 'border-navy ring-1 ring-navy/20'
                            : 'border-border/40 hover:border-navy/30 opacity-60 hover:opacity-100'
                        }`}
                        style={{ width: '40px', height: '40px' }}
                      >
                        <img src={img} alt={`照片 ${imgIdx + 1}`} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[7px] text-center leading-tight">
                          {imgIdx + 1}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Show mapped image info in readOnly mode */}
              {allImages.length > 1 && readOnly && (
                <div className="mt-1.5 flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded overflow-hidden border border-border/40 flex-shrink-0">
                    <img src={allImages[z.imageIndex ?? 0] || allImages[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[9px] text-muted-foreground">照片 {(z.imageIndex ?? 0) + 1}</span>
                </div>
              )}

              {isActive && !readOnly && (
                <p className="text-[9px] text-muted-foreground mt-2 flex items-center gap-1">
                  <Move className="w-3 h-3" /> 拖曳虛線框移動位置，拖曳角落或邊緣調整大小
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
