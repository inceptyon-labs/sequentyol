/**
 * Hailstone chart visualization - shows Collatz sequence as a line chart
 */

import { useMemo, useRef, useEffect } from 'react';
import { useTheme } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';

export function HailstoneChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { themeColors } = useTheme();

  const currentSequence = useCollatzStore((s) => s.currentSequence);
  const selectedNode = useCollatzStore((s) => s.selectedNode);

  // Get the sequence data
  const data = useMemo((): number[] => {
    if (!currentSequence) return [];
    return currentSequence.chain;
  }, [currentSequence]);

  // Draw the chart
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || data.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 40, right: 20, bottom: 50, left: 60 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear
    ctx.fillStyle = themeColors.bg;
    ctx.fillRect(0, 0, width, height);

    // Calculate scales
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const valueRange = maxValue - minValue || 1;

    const xScale = (i: number) => padding.left + (i / (data.length - 1 || 1)) * chartWidth;
    const yScale = (v: number) => padding.top + chartHeight - ((v - minValue) / valueRange) * chartHeight;

    // Draw grid lines
    ctx.strokeStyle = themeColors.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);

    // Horizontal grid lines
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
      const y = padding.top + (i / yTicks) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    }

    ctx.setLineDash([]);

    // Draw axes
    ctx.strokeStyle = themeColors.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, height - padding.bottom);
    ctx.lineTo(width - padding.right, height - padding.bottom);
    ctx.stroke();

    // Draw axis labels
    ctx.fillStyle = themeColors.text;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';

    // X-axis label
    ctx.fillText('Step', width / 2, height - 10);

    // Y-axis label
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Value', 0, 0);
    ctx.restore();

    // Y-axis tick labels
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= yTicks; i++) {
      const value = minValue + (1 - i / yTicks) * valueRange;
      const y = padding.top + (i / yTicks) * chartHeight;
      ctx.fillText(formatNumber(value), padding.left - 8, y);
    }

    // X-axis tick labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xTickCount = Math.min(data.length, 10);
    for (let i = 0; i < xTickCount; i++) {
      const idx = Math.floor((i / (xTickCount - 1 || 1)) * (data.length - 1));
      const x = xScale(idx);
      ctx.fillText(String(idx), x, height - padding.bottom + 8);
    }

    // Draw the line
    ctx.strokeStyle = themeColors.accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();

    data.forEach((value, i) => {
      const x = xScale(i);
      const y = yScale(value);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw points
    data.forEach((value, i) => {
      const x = xScale(i);
      const y = yScale(value);

      // Point color based on value
      let color = themeColors.primary;
      if (value === 1 || value === 2 || value === 4) {
        color = themeColors.cycle;
      } else if (i === 0) {
        color = themeColors.accent;
      }

      ctx.beginPath();
      ctx.arc(x, y, data.length > 50 ? 2 : 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    // Draw title
    ctx.fillStyle = themeColors.text;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `Hailstone Sequence for ${selectedNode?.toLocaleString() ?? 'N/A'}`,
      width / 2,
      10
    );

    // Draw stats
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = themeColors.muted;
    ctx.fillText(
      `Steps: ${data.length - 1} | Peak: ${maxValue.toLocaleString()}`,
      padding.left,
      height - 10
    );

  }, [data, themeColors, selectedNode]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      // Trigger re-render
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = canvas.width; // Force redraw
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!currentSequence || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[var(--bg)]">
        <p className="text-[var(--muted)]">
          Compute a sequence to see the hailstone chart
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full bg-[var(--bg)]">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

function formatNumber(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return Math.round(n).toString();
}
