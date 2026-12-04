import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Eye, Maximize2, Minus, Pencil, Plus, ShieldCheck } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { CvData } from '@/types';
import type { UiKey } from '@/lib/i18n';
import { isCvEmpty } from '@/lib/utils';
import { CvPreview } from './CvPreview';
import { Badge, Button, IconButton } from './ui';

type UpdateData = (mutator: (draft: CvData) => void) => void;
type Translate = (key: UiKey, vars?: Record<string, string | number>) => string;

interface PreviewStageProps {
  data: CvData;
  tr: Translate;
  editMode: boolean;
  onToggleEdit: () => void;
  onUpdate: UpdateData;
  onLoadExample: () => void;
  onOpenJson: () => void;
}

const A4_WIDTH_PX = (210 * 96) / 25.4;
const A4_CONTENT_PX = ((297 - 28) * 96) / 25.4;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 1.25;

export function PreviewStage({
  data,
  tr,
  editMode,
  onToggleEdit,
  onUpdate,
  onLoadExample,
  onOpenJson,
}: PreviewStageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [fit, setFit] = useState(true);
  const [manualZoom, setManualZoom] = useState(1);
  const [pages, setPages] = useState(1);

  const fitZoom = containerWidth > 0 ? Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (containerWidth - 72) / A4_WIDTH_PX)) : 0.8;
  const effectiveZoom = fit ? fitZoom : manualZoom;

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const update = () => setContainerWidth(element.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const measurePages = useCallback(() => {
    const element = cvRef.current;
    if (!element) return;
    const height = element.getBoundingClientRect().height / effectiveZoom;
    const count = Math.max(1, Math.ceil(height / A4_CONTENT_PX - 0.02));
    setPages(count);
  }, [effectiveZoom]);

  useEffect(() => {
    const element = cvRef.current;
    if (!element) return;
    measurePages();
    const observer = new ResizeObserver(measurePages);
    observer.observe(element);
    return () => observer.disconnect();
  }, [measurePages, data]);

  useEffect(() => {
    if ('fonts' in document) {
      void document.fonts.ready.then(measurePages);
    }
  }, [measurePages]);

  const zoomOut = () => {
    setFit(false);
    setManualZoom(Math.max(MIN_ZOOM, Number((effectiveZoom - 0.1).toFixed(2))));
  };

  const zoomIn = () => {
    setFit(false);
    setManualZoom(Math.min(MAX_ZOOM, Number((effectiveZoom + 0.1).toFixed(2))));
  };

  const empty = isCvEmpty(data);

  return (
    <section className="stage" aria-label={tr('preview')}>
      <div className="stage__toolbar">
        <div className="stage__toolbar-group">
          <span className="stage__title">{tr('preview')}</span>
          <Badge tone="neutral">{pages === 1 ? tr('pageCountOne') : tr('pageCountMany', { count: pages })}</Badge>
          <Badge tone="success">
            <ShieldCheck size={12} aria-hidden />
            {tr('atsSafe')}
          </Badge>
        </div>

        <div className="stage__toolbar-group">
          <Button
            variant={editMode ? 'accent' : 'ghost'}
            size="sm"
            onClick={onToggleEdit}
            aria-pressed={editMode}
            title={tr('editHint')}
          >
            {editMode ? <Eye size={15} aria-hidden /> : <Pencil size={15} aria-hidden />}
            <span>{editMode ? tr('editOn') : tr('editOff')}</span>
          </Button>

          <div className="zoom-controls" role="group" aria-label={tr('zoomIn')}>
            <IconButton label={tr('zoomOut')} onClick={zoomOut} disabled={effectiveZoom <= MIN_ZOOM}>
              <Minus size={15} aria-hidden />
            </IconButton>
            <span className="zoom-value" aria-live="polite">
              {Math.round(effectiveZoom * 100)}%
            </span>
            <IconButton label={tr('zoomIn')} onClick={zoomIn} disabled={effectiveZoom >= MAX_ZOOM}>
              <Plus size={15} aria-hidden />
            </IconButton>
            <IconButton label={tr('fitWidth')} onClick={() => setFit(true)} className={fit ? 'is-active' : undefined}>
              <Maximize2 size={15} aria-hidden />
            </IconButton>
          </div>
        </div>
      </div>

      {editMode ? <p className="stage__hint">{tr('editHint')}</p> : null}

      <div className="stage__scroll" ref={scrollRef}>
        {empty ? (
          <div className="stage__empty">
            <p className="stage__empty-title">{tr('emptyPreview')}</p>
            <p className="stage__empty-text">{tr('emptyPreviewHint')}</p>
            <div className="stage__empty-actions">
              <Button variant="primary" size="sm" onClick={onLoadExample}>
                {tr('loadExample')}
              </Button>
              <Button variant="ghost" size="sm" onClick={onOpenJson}>
                {tr('tabJson')}
              </Button>
            </div>
          </div>
        ) : null}

        <div className="sheet" style={{ zoom: effectiveZoom } as CSSProperties}>
          <CvPreview data={data} editMode={editMode} onUpdate={onUpdate} cvRef={cvRef} />
        </div>
      </div>
    </section>
  );
}
