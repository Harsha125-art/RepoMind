function ChatInput({
  repo,
  setRepo,
  question,
  setQuestion,
  askQuestion
}) {
  return (
    <div className="w-full bg-zinc-950/20 backdrop-blur-sm rounded-xl border border-zinc-800/80 shadow-2xl p-4 transition-all duration-300 focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-cyan-500/30">
      
      {/* Main Prompt Input Field */}
      <div className="relative">
        <textarea
          rows={3}
          placeholder="Ask RepoMind to explain architectures, optimize code, or trace logic flows..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full bg-transparent text-zinc-100 placeholder-zinc-500 text-sm outline-none resize-none leading-relaxed tracking-wide custom-scrollbar"
        />
      </div>

      {/* Control Console Footer Utilities */}
      <div className="mt-3 pt-3 border-t border-zinc-900 flex flex-col sm:flex-row gap-3 items-center justify-between">
        
        {/* Repo Scope Input Segment */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center justify-center w-5 h-5 rounded-md bg-zinc-900 border border-zinc-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <input
            type="text"
            placeholder="Target repository name..."
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
            className="bg-transparent text-xs text-zinc-400 font-mono placeholder-zinc-600 outline-none w-full sm:w-48 transition-colors focus:text-zinc-200"
          />
        </div>

        {/* Action Button & Interface Shortcuts */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <span className="text-[10px] text-zinc-600 font-mono select-none hidden md:inline-block">
            Press <kbd className="bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 text-zinc-500">Ctrl</kbd> + <kbd className="bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 text-zinc-500">Enter</kbd>
          </span>
          
          <button
            onClick={askQuestion}
            className="w-full sm:w-auto px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-zinc-100 text-xs font-semibold font-sans tracking-wide transition-all duration-200 shadow-[0_0_15px_rgba(6,182,212,0.15)] hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:-translate-y-0.5 active:translate-y-0"
          >
            Query Context
          </button>
        </div>

      </div>

    </div>
  );
}

export default ChatInput;