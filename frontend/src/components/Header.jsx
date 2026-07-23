
import { useState } from "react";
import nodeApi from "../api/nodeApi";
import aiApi from "../api/aiApi";
import toast from "react-hot-toast";

function Header({ onCloneSuccess }) {
  const [repoUrl, setRepoUrl] = useState("");
  const [isCloning, setIsCloning] = useState(false);

  const handleClone = async () => {
    if (!repoUrl) return;
    setIsCloning(true);
    try {
      // Direct integration with your FastAPI backend endpoint
      const response = await fetch(
       `${aiApi.defaults.baseURL}/clone?repo_url=` + encodeURIComponent(repoUrl),
        {
          method: "POST",
        },
      );
      setRepoUrl("");
      const data = await response.json();

      const repoRes=await nodeApi.post(
        "/api/repos",
        {
          repoName: data.repo,
          repoUrl: repoUrl,
          totalLines: data.total_lines,
          documentsLoaded: data.documents_loaded,
          chunksCreated: data.chunks_created,
        },
        {
          withCredentials: true,
        },
      );

      console.log("repoRes.data",repoRes.data);

      const repoId = repoRes.data._id;

      const summaryRes = await aiApi.post(
        "/summarize-repo",
        {
          repo_name: data.repo,
        },
      );

      const repoSummary = summaryRes.data.summary;

      await nodeApi.post(
        "/api/memory",
        {
          repository: repoId,
          repoSummary,
        },
        {
          withCredentials: true,
        },
      );

      toast.success(
        `Successfully indexed: ${data.repo}! Loaded ${data.documents_loaded} files.`,
      );

      if (onCloneSuccess) {
       onCloneSuccess({
    repository: repoRes.data.repository,
    repoSummary: summaryRes.data.summary
});
      }
    } catch (error) {
      console.error("Cloning operation failed:", error);
      toast.error("Error parsing repository string or contacting indexing engine.");
    } finally {
      setIsCloning(false);
    }
  };

  return (
    <header className="h-14 w-full px-6 flex items-center justify-between bg-[#090a0f]/80 backdrop-blur-md relative select-none z-50 border-b border-zinc-900">
      {/* Brand Identity Vector & Monogram */}
      <div className="flex items-center gap-3 w-1/4 min-w-[180px]">
        {/* Abstract Logo Element */}
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.25)]">
          <span className="text-xs font-black font-mono tracking-tighter text-zinc-900">
            RM
          </span>
        </div>

        {/* Core Product Text Rendering */}
        <div className="flex items-baseline gap-2">
          <h1 className="text-sm font-bold font-sans tracking-tight text-zinc-100">
            RepoMind
          </h1>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 font-bold tracking-wider uppercase">
            v1.0.0
          </span>
        </div>
      </div>

      {/* INTEGRATION: Centralized Codebase Clone Console */}
      <div className="flex-1 max-w-2xl mx-4 hidden sm:block">
        <div className="flex items-center gap-2 bg-zinc-950/60 p-1.5 pl-3 rounded-xl border border-zinc-800/50 shadow-inner group focus-within:border-zinc-700 transition-all duration-200">
          <span className="text-zinc-600 group-focus-within:text-cyan-500 font-mono text-[10px] uppercase font-bold tracking-wider select-none">
            Repo URL
          </span>
          <input
            type="text"
            placeholder="Paste GitHub Repository URL (e.g., https://github.com/user/project)..."
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            disabled={isCloning}
            className="flex-1 bg-transparent text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none px-2 min-w-0 disabled:opacity-50"
          />
          <button
            onClick={handleClone}
            disabled={isCloning || !repoUrl}
            className="px-4 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-zinc-800 disabled:to-zinc-800 text-zinc-100 disabled:text-zinc-500 text-xs font-medium font-sans rounded-lg transition-all duration-150 shadow-lg disabled:shadow-none font-semibold tracking-wide"
          >
            {isCloning ? (
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
                <span>Indexing...</span>
              </div>
            ) : (
              "Connect"
            )}
          </button>
        </div>
      </div>

      {/* Realtime System Operation Meta Metrics */}
      <div className="flex items-center gap-4 w-1/4 justify-end min-w-[180px]">
        {/* Telemetry Operational Status Indicator */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/60 border border-zinc-800/40">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          <span className="text-[10px] font-mono tracking-wider font-semibold text-zinc-400 uppercase whitespace-nowrap">
            Graph Engine Active
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
