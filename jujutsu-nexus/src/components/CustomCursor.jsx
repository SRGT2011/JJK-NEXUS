import { useEffect, useRef } from 'react';
import useStore from '../stores/useStore';

const modeColors = {
  sukuna: '#ff0040', gojo: '#00d4ff', megumi: '#8800ff', mahoraga: '#ffaa00',
};

export default function CustomCursor() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });
  const { activeMode, techniqueActive } = useStore();
  const color = modeColors[activeMode] || '#00d4ff';

  useEffect(() => {
    const onMove = (e) => { pos.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('mousemove', onMove);

    let rafId;
    const animate = () => {
      smooth.current.x += (pos.current.x - smooth.current.x) * 0.15;
      smooth.current.y += (pos.current.y - smooth.current.y) * 0.15;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate(${smooth.current.x - 10}px, ${smooth.current.y - 10}px)`;
      }
      if (innerRef.current) {
        innerRef.current.style.transform = `translate(${pos.current.x - 2}px, ${pos.current.y - 2}px)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Outer ring - smooth follow */}
      <div
        ref={outerRef}
        className="fixed top-0 left-0 pointer-events-none z-[99998]"
        style={{
          width: techniqueActive ? 40 : 20,
          height: techniqueActive ? 40 : 20,
          border: `1px solid ${color}`,
          borderRadius: '50%',
          boxShadow: `0 0 ${techniqueActive ? 20 : 8}px ${color}60`,
          transition: 'width 0.3s, height 0.3s, box-shadow 0.3s',
          mixBlendMode: 'screen',
        }}
      />
      {/* Inner dot - exact position */}
      <div
        ref={innerRef}
        className="fixed top-0 left-0 pointer-events-none z-[99999]"
        style={{
          width: 4,
          height: 4,
          background: color,
          borderRadius: '50%',
          boxShadow: `0 0 6px ${color}`,
          mixBlendMode: 'screen',
        }}
      />
    </>
  );
}
