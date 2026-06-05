import { useEffect, useRef, useCallback } from 'react';

/**
 * useCaptureCanvas
 *
 * Every frame, composites a list of source canvases (in order) into a single
 * output canvas that the PostProcessing shader can sample as a texture.
 *
 * Usage:
 *   const { captureRef, registerCanvas, unregisterCanvas } = useCaptureCanvas(width, height);
 *
 * Register any canvas you want included:
 *   registerCanvas(myCanvasRef.current, 'energy');
 *
 * Pass captureRef to <PostProcessing sourceCanvasRef={captureRef} />
 */
export function useCaptureCanvas(width = 1280, height = 720) {
  const captureRef   = useRef(null);
  const sourcesRef   = useRef(new Map()); // id → { canvas, alpha }
  const rafRef       = useRef(null);
  const ctxRef       = useRef(null);

  // Initialise the capture canvas once
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width  = width;
    canvas.height = height;
    captureRef.current = canvas;
    ctxRef.current = canvas.getContext('2d');

    const composite = () => {
      const ctx = ctxRef.current;
      if (!ctx) { rafRef.current = requestAnimationFrame(composite); return; }

      ctx.clearRect(0, 0, width, height);

      // Draw each registered source in insertion order
      sourcesRef.current.forEach(({ canvas: src, alpha }) => {
        if (!src || src.width === 0 || src.height === 0) return;
        try {
          ctx.globalAlpha = alpha ?? 1;
          ctx.drawImage(src, 0, 0, width, height);
        } catch {
          // canvas may be tainted or detached — skip
        }
      });

      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(composite);
    };

    rafRef.current = requestAnimationFrame(composite);

    return () => cancelAnimationFrame(rafRef.current);
  }, [width, height]);

  const registerCanvas = useCallback((canvas, id, alpha = 1) => {
    if (!canvas) return;
    sourcesRef.current.set(id, { canvas, alpha });
  }, []);

  const unregisterCanvas = useCallback((id) => {
    sourcesRef.current.delete(id);
  }, []);

  const updateAlpha = useCallback((id, alpha) => {
    const entry = sourcesRef.current.get(id);
    if (entry) entry.alpha = alpha;
  }, []);

  return { captureRef, registerCanvas, unregisterCanvas, updateAlpha };
}
