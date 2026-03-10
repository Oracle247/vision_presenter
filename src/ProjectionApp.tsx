import { useEffect, useRef, useState } from 'react';
import { ProjectionRenderer } from './engine/ProjectionRenderer';
import { useProjectionSync } from './hooks/useProjectionSync';

export default function ProjectionApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState<ProjectionRenderer | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const projRenderer = new ProjectionRenderer();
    projRenderer.init(canvas).then(() => {
      setRenderer(projRenderer);
    });

    return () => {
      projRenderer.destroy();
    };
  }, []);

  useProjectionSync(renderer);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        position: 'fixed',
        top: 0,
        left: 0,
      }}
    />
  );
}
