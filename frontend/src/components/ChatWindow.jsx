import ChatMessage from "./ChatMessages.jsx"; // Fixed matching import filename from your prev structure

function ChatWindow({ messages }) {
  const hasMessages = messages && messages.length > 0;

  return (
    <div className="h-full w-full overflow-y-auto px-6 py-8 bg-transparent scroll-smooth custom-scrollbar relative flex flex-col justify-between">
      
      {/* Empty State View: Developer Onboarding HUD */}
      {!hasMessages && (
        <div className="flex-1 flex flex-col items-center justify-center text-center my-auto max-w-md mx-auto animate-fade-in select-none">
          {/* Central Logo Ring Accent */}
          <div className="relative w-16 h-16 rounded-2xl bg-zinc-950 border border-zinc-800/80 flex items-center justify-center mb-6 shadow-2xl">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/0 opacity-60" />
            <span className="text-xl font-black font-mono tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
              RM
            </span>
            <span className="absolute -bottom-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          </div>

          <h3 className="text-sm font-semibold text-zinc-200 tracking-wide font-sans mb-1.5">
            Repository Analysis Engine Active
          </h3>
          <p className="text-xs text-zinc-500 max-w-xs leading-relaxed mb-6">
            Provide a target codebase and query context to index structural graphs, dependencies, and internal routes.
          </p>

          {/* Quick Action Suggestion Chips */}
          <div className="grid grid-cols-1 gap-2 w-full">
            <div className="px-3 py-2 rounded-lg bg-zinc-900/40 border border-zinc-800/50 text-[11px] font-mono text-zinc-400 text-left hover:border-zinc-700/60 transition-colors cursor-pointer">
              • Explain the codebase initialization flow
            </div>
            <div className="px-3 py-2 rounded-lg bg-zinc-900/40 border border-zinc-800/50 text-[11px] font-mono text-zinc-400 text-left hover:border-zinc-700/60 transition-colors cursor-pointer">
              • Trace all active API endpoints and routes
            </div>
          </div>
        </div>
      )}

      {/* Message Streaming Thread */}
      {hasMessages && (
        <div className="space-y-8 w-full max-w-5xl mx-auto flex-1">
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message}
            />
          ))}
        </div>
      )}

      {/* Clean Bottom Fade Guard */}
      <div className="pointer-events-none absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-[#090a0f]/40 to-transparent z-10" />
    </div>
  );
}

export default ChatWindow;