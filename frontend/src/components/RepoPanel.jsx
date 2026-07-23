import { useState } from "react";

function RepoPanel({
  repositories = [],
  activeRepo,
  onSelectRepo,
}) {
  console.log("activeRepo",activeRepo);
  const [expandedRepo, setExpandedRepo] = useState(null);

  const getRepoIcon = () => (
    <span className="text-cyan-400 font-bold text-sm">📦</span>
  );

  return (
    <div className="h-full w-full bg-[#0b0c11] border-r border-zinc-900 flex flex-col select-none">

      {/* Header */}
      <div className="p-4 border-b border-zinc-900/80 bg-[#0d0f16]/30">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />

          <h2 className="text-zinc-200 text-xs font-bold uppercase tracking-widest font-mono">
            Repositories
          </h2>
        </div>

        <p className="text-[11px] text-zinc-500 mt-1">
          Indexed repositories
        </p>
      </div>

      {/* Repository List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">

        {repositories.length === 0 ? (
          <div className="flex items-center justify-center h-40 text-zinc-600 text-xs font-mono uppercase tracking-wider">
            No Repository Indexed
          </div>
        ) : (
          repositories.map((repo) => {
            const selected = activeRepo?._id === repo._id;

            return (
              <div
                key={repo._id}
                className={`
                  rounded-lg
                  border
                  cursor-pointer
                  transition-all
                  duration-150

                  ${
                    selected
                      ? "border-cyan-500 bg-cyan-500/10"
                      : "border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40"
                  }
                `}
              >
                <div
                  onClick={() => {
                    setExpandedRepo(
                      expandedRepo === repo._id ? null : repo._id
                    );

                    onSelectRepo?.(repo);
                  }}
                  className="flex items-center justify-between px-3 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">

                    {getRepoIcon()}

                    <span className="truncate font-mono text-sm text-zinc-200">
                      {repo.name.replace(".git", "")}
                    </span>
                  </div>

                  <span className="text-zinc-500">
                    {expandedRepo === repo._id ? "▼" : "▶"}
                  </span>
                </div>

                {expandedRepo === repo._id && (
                  <div className="border-t border-zinc-800 px-4 py-3 text-[11px] text-zinc-500 font-mono">
                    Repository indexed successfully.
                    <br />
                    Ask questions to explore this codebase.
                  </div>
                )}
              </div>
            );
          })
        )}

      </div>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-900 text-[10px] font-mono text-zinc-600 flex justify-between uppercase">
        <span>
  {activeRepo ? activeRepo.name.replace(".git", "") : "No Repo"}
</span>

        <span>{repositories.length} Repo(s)</span>
      </div>

    </div>
  );
}

export default RepoPanel;