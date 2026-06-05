import { useEffect, useRef, useCallback } from 'react';
import useStore from '../stores/useStore';
import { getGPUTier } from '../utils/nexusUtils';

const QUALITY_THRESHOLDS = {
  high:   { minFPS: 50, particles: true,  streams: true,  threeJS: true  },
  medium: { minFPS: 30, particles: true,  streams: true,  threeJS: false },
  low:    { minFPS: 0,  particles: false, streams: false, threeJS: false },
};

export function usePerformanceMonitor() {
  const samplesRef = useRef([]);
  const qualityRef = useRef('high');
  const lastAdjustRef = useRef(0);
  const { fps, updateSettings } = useStore();

  const gpuTier = useRef(getGPUTier());

  // Initial quality based on GPU tier
  useEffect(() => {
    const tier = gpuTier.current;
    if (tier === 'low') {
      updateSettings({ particlesEnabled: false, showEnergyStreams: true });
      qualityRef.current = 'medium';
    }
  }, [updateSettings]);

  const adjustQuality = useCallback((currentFPS) => {
    const now = Date.now();
    // Only adjust every 5 seconds to avoid thrashing
    if (now - lastAdjustRef.current < 5000) return;

    samplesRef.current.push(currentFPS);
    if (samplesRef.current.length > 10) samplesRef.current.shift();

    const avgFPS = samplesRef.current.reduce((a, b) => a + b, 0) / samplesRef.current.length;
    const current = qualityRef.current;

    if (avgFPS < 25 && current !== 'low') {
      qualityRef.current = 'low';
      updateSettings({ particlesEnabled: false, showEnergyStreams: false });
      lastAdjustRef.current = now;
      console.info('[Nexus] Quality → LOW (FPS:', Math.round(avgFPS), ')');
    } else if (avgFPS < 40 && current === 'high') {
      qualityRef.current = 'medium';
      updateSettings({ particlesEnabled: true, showEnergyStreams: true });
      lastAdjustRef.current = now;
      console.info('[Nexus] Quality → MEDIUM (FPS:', Math.round(avgFPS), ')');
    } else if (avgFPS > 55 && current !== 'high') {
      qualityRef.current = 'high';
      updateSettings({ particlesEnabled: true, showEnergyStreams: true });
      lastAdjustRef.current = now;
      console.info('[Nexus] Quality → HIGH (FPS:', Math.round(avgFPS), ')');
    }
  }, [updateSettings]);

  useEffect(() => {
    adjustQuality(fps);
  }, [fps, adjustQuality]);

  return { quality: qualityRef.current, gpuTier: gpuTier.current };
}
