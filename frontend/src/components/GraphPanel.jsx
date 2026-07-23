import { useEffect, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap
} from "reactflow";

import "reactflow/dist/style.css";

// FIX: Define empty immutable configurations outside the render scope to stop the console warning #002
const nodeTypes = {};
const edgeTypes = {};

function GraphPanel({ nodes, edges }) {
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  useEffect(() => {
    if (reactFlowInstance && nodes.length > 0) {
      reactFlowInstance.fitView({ padding: 0.16 });
    }
  }, [nodes, edges, reactFlowInstance]);

  return (
    <div className="w-full h-full flex bg-[#0a0b10] relative overflow-hidden group select-none">
      
      {/* Outer Layer Technical Vignette Shadow */}
      <div className="absolute inset-0 pointer-events-none border border-zinc-800/20 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] z-20" />

      {/* Primary ReactFlow Canvas Structure */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        onInit={setReactFlowInstance}
        className="w-full h-full text-zinc-100"
      >
        {/* Sleek Custom MiniMap Viewport */}
        <MiniMap
          style={{
            background: "#0d0e16",
            border: "1px solid rgba(63, 63, 70, 0.4)",
            borderRadius: "12px",
          }}
          nodeColor={(node) => {
            return node.style?.background || "#1e293b";
          }}
          maskColor="rgba(9, 10, 15, 0.7)"
          className="!bottom-4 !right-4 !m-0 hidden sm:block backdrop-blur-md shadow-2xl"
        />

        {/* Floating Controller Deck */}
        <Controls
          showInteractive={false}
          className="!absolute !bottom-4 !left-4 !m-0 !flex !flex-row !gap-1 !bg-zinc-950/80 !border !border-zinc-800/80 !p-1.5 !rounded-xl !shadow-2xl !backdrop-blur-md"
          style={{
            button: {
              background: "transparent",
              border: "none",
              color: "#a1a1aa",
              fill: "currentColor",
              width: "26px",
              height: "26px",
              borderRadius: "6px",
            }
          }}
        />

        {/* Tactical Matrix Mesh Pattern Background */}
        <Background
          variant="lines"
          color="#1e293b"
          gap={30}
          size={1}
          opacity={0.15}
        />
      </ReactFlow>

    </div>
  );
}

export default GraphPanel;