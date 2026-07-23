import React from 'react';

function Sidebar({ files }) {
  return (
    <div className="w-full h-full bg-[#0a0b10]/90 flex flex-col select-none">
      {/* Segment Header */}
      <div className="p-4 border-b border-zinc-900/80 bg-[#0d0f16]/30">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
          <h2 className="text-zinc-300 text-xs font-bold uppercase tracking-widest font-mono">
            Active Sources
          </h2>
        </div>
        <p className="text-[11px] text-zinc-500 font-sans mt-1">
          Files referenced in current chat
        </p>
      </div>

      {/* Dynamic File Item Thread */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
        {files.length === 0 ? (
          <div className="h-32 flex flex-col items-center justify-center text-center opacity-40">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              No Context Active
            </span>
          </div>
        ) : (
          files.map((file, index) => {
          
            const parts = file.split(/[/\\]/);
            const fileName = parts.pop();
            const folder = parts.pop() || ''; 

            return (
              <div
                key={index}
                className="w-full px-3 py-2.5 rounded-lg bg-zinc-950/40 border border-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 hover:border-zinc-800/80 cursor-pointer transition-all duration-150 flex items-center justify-between group font-mono text-xs relative overflow-hidden"
              >
                {/* Core File Layout Segment */}
                <div className="flex items-center gap-2 min-w-0 w-full">
                  {/* Code Asset Identifier Tag */}
                  <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/5 px-1 rounded border border-emerald-500/10 opacity-70 group-hover:opacity-100 transition-opacity">
                    REF
                  </span>

                  {/* Clean Truncated Route String */}
                  <div className="flex flex-col min-w-0">
                    <span className="truncate text-zinc-300 font-semibold">
                      {fileName}
                    </span>
                    {folder && (
                      <span className="text-[10px] text-zinc-500 truncate">
                        {folder}
                      </span>
                    )}
                  </div>
                </div>

                {/* Decorative Subtle Interactive Arrow Indicator */}
                <span className="text-[10px] text-zinc-600 font-sans transition-transform duration-150 transform translate-x-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 ml-1">
                  →
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Sidebar;