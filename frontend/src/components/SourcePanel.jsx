function SourcePanel({ sources }) {
  return (
    <div className="mt-4 w-full select-none select-none">
      
      {/* Structural Label Header */}
      <div className="flex items-center gap-1.5 mb-2.5 opacity-60">
        <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-zinc-400">
          Referenced Trace Context
        </span>
      </div>

      {/* Grid Iteration Flow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {sources.map((source, index) => (
          <div
            key={index}
            className="group p-3 rounded-xl bg-zinc-950/40 border border-zinc-900/80 hover:border-zinc-800 hover:bg-zinc-900/20 transition-all duration-150 flex flex-col gap-2 relative overflow-hidden"
          >
            {/* Upper Section: Core File Route Descriptor */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[9px] font-mono font-bold px-1 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-500 uppercase tracking-tight">
                src
              </span>
              <p className="text-xs font-mono text-zinc-300 truncate select-all group-hover:text-zinc-200">
                {source.file}
              </p>
            </div>

            {/* Lower Section: Actionable Routine / Function Mapping */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[9px] font-mono font-bold px-1 py-0.5 rounded bg-cyan-500/5 border border-cyan-500/10 text-cyan-400/80 uppercase tracking-tight">
                fn
              </span>
              <p className="text-xs font-mono text-cyan-400/90 truncate font-semibold select-all group-hover:text-cyan-400">
                {source.function || "anonymous"}
                <span className="text-zinc-600 font-sans font-normal text-[11px]">()</span>
              </p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default SourcePanel;