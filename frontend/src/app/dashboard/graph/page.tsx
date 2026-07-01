"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Network, RotateCw } from "lucide-react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from "reactflow";
import "reactflow/dist/style.css";

import { Card, CardContent } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { useAuthStore } from "@/store/auth";

const TYPE_COLORS: Record<string, { bg: string; ring: string }> = {
  Asset: { bg: "#1e3a8a", ring: "#3b82f6" },
  Document: { bg: "#064e3b", ring: "#10b981" },
  FailureCode: { bg: "#7f1d1d", ring: "#ef4444" },
  Regulation: { bg: "#4c1d95", ring: "#a78bfa" },
  Personnel: { bg: "#78350f", ring: "#f59e0b" },
  Date: { bg: "#1f2937", ring: "#9ca3af" },
};

function layoutNodes(nodes: Node[]): Node[] {
  // Force a simple radial layout so the graph looks meaningful without
  // pulling in dagre for the demo.
  const center = { x: 0, y: 0 };
  const total = nodes.length || 1;
  return nodes.map((n, i) => {
    const angle = (i / total) * Math.PI * 2;
    const radius = Math.min(280, 60 + total * 8);
    return {
      ...n,
      position: {
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
      },
    };
  });
}

export default function KnowledgeGraphPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuthStore();

  const fetchGraph = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/graph`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      );
      if (!response.ok) throw new Error(`Backend returned ${response.status}`);
      const data = await response.json();

      const initialNodes: Node[] = (data.nodes || []).map((n: any) => {
        const color = TYPE_COLORS[n.type] ?? { bg: "#374151", ring: "#9ca3af" };
        return {
          id: n.id,
          data: { label: n.label || n.id },
          type: "default",
          style: {
            background: color.bg,
            color: "#fff",
            border: `1.5px solid ${color.ring}`,
            borderRadius: 12,
            padding: "10px 14px",
            fontSize: 12,
            fontWeight: 600,
            minWidth: 100,
            textAlign: "center",
            boxShadow: `0 0 0 1px rgba(0,0,0,0.4), 0 6px 24px rgba(0,0,0,0.45)`,
          },
        };
      });

      const initialEdges: Edge[] = (data.edges || []).map((e: any, i: number) => ({
        id: `e${i}`,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: true,
        style: { stroke: "rgba(167, 139, 250, 0.5)", strokeWidth: 1.5 },
        labelStyle: { fill: "#a9b0bc", fontSize: 10, fontWeight: 500 },
        labelBgStyle: { fill: "#0c0f15", fillOpacity: 0.9 },
        labelBgPadding: [4, 6] as [number, number],
        labelBgBorderRadius: 4,
      }));

      setNodes(layoutNodes(initialNodes));
      setEdges(initialEdges);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load graph");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchGraph();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const legend = useMemo(
    () => Object.entries(TYPE_COLORS).map(([type, c]) => ({ type, ...c })),
    [],
  );

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col gap-4">
      <PageHeader
        eyebrow="Knowledge Graph"
        title="Connected industrial intelligence"
        description="Live view of every entity the agent has extracted from your documents — assets, failures, regulations and more."
        action={
          <button onClick={fetchGraph} className="btn-secondary">
            <RotateCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        }
      />

      <Card className="min-h-0 flex-1 overflow-hidden">
        <CardContent className="relative h-full p-0">
          {loading ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink-950/40 backdrop-blur-sm">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-ink-200">
                <Loader2 className="h-4 w-4 animate-spin text-accent-300" />
                Querying Neo4j…
              </div>
            </div>
          ) : error ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <Network className="h-10 w-10 text-ink-600" />
              <p className="text-sm text-ink-300">
                Couldn&apos;t reach the graph backend. <span className="text-ink-500">{error}</span>
              </p>
              <button onClick={fetchGraph} className="btn-secondary">
                <RotateCw className="h-3.5 w-3.5" /> Retry
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full w-full"
            >
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={(p) => setEdges((eds) => addEdge(p, eds))}
                fitView
                proOptions={{ hideAttribution: false }}
                defaultEdgeOptions={{ type: "smoothstep" }}
              >
                <Background color="rgba(255,255,255,0.06)" gap={20} size={1.2} />
                <Controls position="bottom-right" />
                <MiniMap
                  pannable
                  zoomable
                  nodeStrokeColor={(n) => {
                    const ring = (n.style as any)?.border as string | undefined;
                    return ring || "#9ca3af";
                  }}
                  nodeColor={(n) => (n.style?.background as string) || "#374151"}
                  maskColor="rgba(0,0,0,0.6)"
                  style={{
                    background: "rgba(12,15,21,0.85)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: 12,
                  }}
                />
              </ReactFlow>

              <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
                {legend.map((l) => (
                  <div
                    key={l.type}
                    className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-ink-900/80 px-3 py-1 text-[11px] text-ink-200 backdrop-blur"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: l.ring }}
                    />
                    {l.type}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
