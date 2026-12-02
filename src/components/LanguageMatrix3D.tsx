"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, ZoomIn, ZoomOut, Play, Pause } from "lucide-react";
import {
  MATRIX_X_DIMENSIONS,
  MATRIX_Y_POS,
  MATRIX_Z_DEPTHS,
  MatrixCell,
  MatrixTransition,
} from "@/lib/grammar/languageMatrix";

interface LanguageMatrix3DProps {
  cells: MatrixCell[];
  transitions: MatrixTransition[];
  activePathKeys?: string[];
  selectedCellKey: string | null;
  onSelectCell: (key: string) => void;
}

interface ProjectedNode {
  cell: MatrixCell;
  sx: number;
  sy: number;
  depth: number;
  radius: number;
  color: string;
}

export function LanguageMatrix3D({
  cells,
  transitions,
  activePathKeys = [],
  selectedCellKey,
  onSelectCell,
}: LanguageMatrix3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const projectedRef = useRef<ProjectedNode[]>([]);

  const [yaw, setYaw] = useState(-0.58);
  const [pitch, setPitch] = useState(0.42);
  const [zoom, setZoom] = useState(1.0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    if (!autoRotate) return;
    let raf = 0;
    const tick = () => {
      setYaw((prev) => prev + 0.0022);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2 + 12;
    const scale = Math.min(width, height) * 0.36 * zoom;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const project = (nx: number, ny: number, nz: number) => {
      // Rotate around Y
      const x1 = nx * cosY - nz * sinY;
      const z1 = nx * sinY + nz * cosY;
      // Rotate around X (pitch)
      const y2 = ny * cosP - z1 * sinP;
      const z2 = ny * sinP + z1 * cosP;
      const persp = 3.2 / (3.2 + z2);
      return {
        sx: cx + x1 * scale * persp,
        sy: cy + y2 * scale * persp,
        depth: z2,
        persp,
      };
    };

    const coordOf = (dim: string, pos: string, z: number) => {
      const xi = Math.max(0, MATRIX_X_DIMENSIONS.findIndex((d) => d.id === dim));
      const yi = Math.max(0, MATRIX_Y_POS.findIndex((p) => p.id === pos));
      const nx = (xi / (MATRIX_X_DIMENSIONS.length - 1) - 0.5) * 1.8;
      const ny = (yi / (MATRIX_Y_POS.length - 1) - 0.5) * 1.5;
      const nz = (z / (MATRIX_Z_DEPTHS.length - 1) - 0.5) * 1.3;
      return { nx, ny, nz };
    };

    // Draw subtle 3D bounding cube & Z-planes
    ctx.lineWidth = 1;
    for (let zi = 0; zi < MATRIX_Z_DEPTHS.length; zi++) {
      const nz = (zi / (MATRIX_Z_DEPTHS.length - 1) - 0.5) * 1.3;
      const corners = [
        project(-0.9, -0.75, nz),
        project(0.9, -0.75, nz),
        project(0.9, 0.75, nz),
        project(-0.9, 0.75, nz),
      ];
      ctx.strokeStyle = zi === 2 ? "rgba(251, 191, 36, 0.22)" : "rgba(148, 163, 184, 0.10)";
      ctx.beginPath();
      ctx.moveTo(corners[0].sx, corners[0].sy);
      corners.slice(1).forEach((c) => ctx.lineTo(c.sx, c.sy));
      ctx.closePath();
      ctx.stroke();

      // Z label
      ctx.fillStyle = zi === 2 ? "rgba(251, 191, 36, 0.75)" : "rgba(148, 163, 184, 0.55)";
      ctx.font = "10px monospace";
      ctx.fillText(`Z${zi}`, corners[0].sx - 18, corners[0].sy + 3);
    }

    // Axis captions on front-bottom edges
    const xStart = project(-0.95, 0.85, -0.65);
    const xEnd = project(0.95, 0.85, -0.65);
    ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
    ctx.beginPath();
    ctx.moveTo(xStart.sx, xStart.sy);
    ctx.lineTo(xEnd.sx, xEnd.sy);
    ctx.stroke();
    ctx.fillStyle = "rgba(45, 212, 191, 0.85)";
    ctx.font = "11px monospace";
    ctx.fillText("X: 8 Σημασίες →", (xStart.sx + xEnd.sx) / 2 - 45, (xStart.sy + xEnd.sy) / 2 + 14);

    // Build cell lookup for projected positions
    const maxCount = Math.max(1, ...cells.map((c) => c.count));
    const nodeMap = new Map<string, ProjectedNode>();
    const projectedList: ProjectedNode[] = [];

    for (const cell of cells) {
      const { nx, ny, nz } = coordOf(cell.dim, cell.pos, cell.z);
      const p = project(nx, ny, nz);
      const dimMeta = MATRIX_X_DIMENSIONS.find((d) => d.id === cell.dim);
      const baseRadius = 3.5 + Math.sqrt(cell.count / maxCount) * 14;
      const node: ProjectedNode = {
        cell,
        sx: p.sx,
        sy: p.sy,
        depth: p.depth,
        radius: baseRadius * p.persp,
        color: dimMeta?.color || "#14B8A6",
      };
      nodeMap.set(cell.key, node);
      projectedList.push(node);
    }

    // Draw 4th Dimension (T): Top transitions
    for (const tr of transitions.slice(0, 22)) {
      const from = nodeMap.get(tr.fromKey);
      const to = nodeMap.get(tr.toKey);
      if (!from || !to) continue;
      const alpha = Math.min(0.65, 0.15 + tr.probability * 0.55);
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.lineWidth = Math.max(1, tr.probability * 2.8);
      ctx.beginPath();
      ctx.moveTo(from.sx, from.sy);
      const mx = (from.sx + to.sx) / 2;
      const my = (from.sy + to.sy) / 2 - 14;
      ctx.quadraticCurveTo(mx, my, to.sx, to.sy);
      ctx.stroke();
    }

    // Draw active sentence trajectory (4th Dimension live path)
    if (activePathKeys.length >= 2) {
      ctx.strokeStyle = "#FBBF24";
      ctx.lineWidth = 2.6;
      for (let i = 0; i < activePathKeys.length - 1; i++) {
        const a = nodeMap.get(activePathKeys[i]);
        const b = nodeMap.get(activePathKeys[i + 1]);
        if (!a || !b) continue;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
    }

    // Sort back-to-front for painter's algorithm
    projectedList.sort((a, b) => b.depth - a.depth);
    projectedRef.current = projectedList;

    for (const node of projectedList) {
      const isSelected = node.cell.key === selectedCellKey;
      const isHovered = node.cell.key === hoveredKey;
      const inPath = activePathKeys.includes(node.cell.key);

      ctx.beginPath();
      ctx.arc(node.sx, node.sy, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = node.color;
      ctx.globalAlpha = isSelected || isHovered || inPath ? 1 : 0.84;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (isSelected || isHovered || inPath) {
        ctx.lineWidth = isSelected ? 2.5 : 1.8;
        ctx.strokeStyle = inPath ? "#FBBF24" : "#FFFFFF";
        ctx.stroke();
      }

      if (isSelected || isHovered || node.radius > 10) {
        ctx.fillStyle = "#F8FAFC";
        ctx.font = "10px monospace";
        const posShort = MATRIX_Y_POS.find((p) => p.id === node.cell.pos)?.short || node.cell.pos;
        ctx.fillText(
          `${posShort}·Z${node.cell.z} (${node.cell.count})`,
          node.sx + node.radius + 4,
          node.sy + 3
        );
      }
    }
  }, [cells, transitions, activePathKeys, selectedCellKey, hoveredKey, yaw, pitch, zoom]);

  const findHit = (clientX: number, clientY: number): ProjectedNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Search front-to-back (reverse of sorted list)
    const list = projectedRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      const dx = x - n.sx;
      const dy = y - n.sy;
      if (dx * dx + dy * dy <= Math.max(10, n.radius + 4) ** 2) {
        return n;
      }
    }
    return null;
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0F172A] shadow-lg">
      <canvas
        ref={canvasRef}
        className="h-[460px] w-full cursor-grab active:cursor-grabbing"
        onMouseDown={(e) => {
          setAutoRotate(false);
          draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
        }}
        onMouseMove={(e) => {
          if (draggingRef.current.active) {
            const dx = e.clientX - draggingRef.current.x;
            const dy = e.clientY - draggingRef.current.y;
            draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
            setYaw((v) => v + dx * 0.008);
            setPitch((v) => Math.max(-1.2, Math.min(1.2, v + dy * 0.008)));
          } else {
            const hit = findHit(e.clientX, e.clientY);
            setHoveredKey(hit ? hit.cell.key : null);
          }
        }}
        onMouseUp={() => {
          draggingRef.current.active = false;
        }}
        onMouseLeave={() => {
          draggingRef.current.active = false;
          setHoveredKey(null);
        }}
        onClick={(e) => {
          const hit = findHit(e.clientX, e.clientY);
          if (hit) onSelectCell(hit.cell.key);
        }}
      />

      {/* HUD Controls */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto rounded-lg border border-white/10 bg-slate-900/80 px-3 py-1.5 backdrop-blur">
          <div className="font-mono text-[10px] uppercase tracking-wider text-teal-300">
            4D Τανυστής Γλώσσας · M[X, Y, Z, T]
          </div>
          <div className="text-[11px] text-slate-300">
            Σύρε για περιστροφή · Κλικ σε κόμβο για επιθεώρηση
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-200 hover:border-teal-400"
            title={autoRotate ? "Παύση περιστροφής" : "Αυτόματη περιστροφή"}
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
            className="rounded-lg border border-white/15 bg-slate-900/80 p-1.5 text-slate-200 hover:border-teal-400"
            title="Μεγέθυνση"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, z - 0.15))}
            className="rounded-lg border border-white/15 bg-slate-900/80 p-1.5 text-slate-200 hover:border-teal-400"
            title="Σμίκρυνση"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setYaw(-0.58);
              setPitch(0.42);
              setZoom(1.0);
            }}
            className="rounded-lg border border-white/15 bg-slate-900/80 p-1.5 text-slate-200 hover:border-teal-400"
            title="Επαναφορά γωνίας"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-950/80 px-4 py-2.5 text-[11px] text-slate-300">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-400" /> Κόμβος Λεξιλογίου (X·Y·Z)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-sky-400" /> 4η Διάσταση T (Έλξη P(next|curr))
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-amber-400" /> Τροχιά Ενεργής Πρότασης
          </span>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          {cells.length} ενεργά κελιά · {transitions.length} συνδέσεις T
        </span>
      </div>
    </div>
  );
}
