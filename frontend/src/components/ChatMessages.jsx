import ReactMarkdown from "react-markdown";
import SourcePanel from "./SourcePanel.jsx";
import remarkGfm from "remark-gfm";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function ChatMessage({ message }) {
  return (
    <div className="w-full space-y-6 py-4 animate-fade-in">

      {/* User Query Layer - High-End Minimalist Right Alignment */}
      <div className="flex justify-end w-full pl-12">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 text-zinc-100 rounded-2xl rounded-tr-sm border border-zinc-800/80 px-5 py-3.5 max-w-2xl shadow-xl text-sm leading-relaxed tracking-wide">
          <div className="flex items-center gap-2 mb-1.5 opacity-40 select-none">
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">User Terminal</span>
          </div>
          {message.question}
        </div>
      </div>

      {/* Assistant System Response Layer */}
      <div className="flex justify-start w-full pr-12">
        <div className="w-full max-w-4xl bg-[#0b0c10]/60 backdrop-blur-sm rounded-2xl rounded-tl-sm border border-zinc-900 px-6 py-5 shadow-2xl relative overflow-hidden group">
          
          {/* Subtle Accent Glow Indicator */}
          <div className="absolute top-0 left-0 w-[2px] h-10 bg-cyan-500/80 rounded-r opacity-70" />
          
          <div className="flex items-center gap-2 mb-3 opacity-50 select-none">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-zinc-300">RepoMind Core</span>
          </div>

          {/* Markdown Context Frame */}
          <div className="text-zinc-200 text-sm leading-relaxed tracking-wide space-y-4">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Enhanced Code Block Rendering
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || "");

                  return !inline && match ? (
                    <div className="my-5 w-full rounded-xl border border-zinc-800/80 bg-[#161b22]/50 shadow-lg overflow-hidden font-mono text-xs">
                      {/* Premium IDE Header Mockup */}
                      <div className="bg-zinc-900/90 px-4 py-2 border-b border-zinc-800/60 flex items-center justify-between select-none">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700/60" />
                          <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700/60" />
                          <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700/60" />
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">
                          {match[1]}
                        </span>
                      </div>
                      
                      {/* Code Content Base */}
                      <div className="p-1 bg-[#282c34]">
                        <SyntaxHighlighter
                          style={oneDark}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{
                            background: "transparent",
                            padding: "1rem",
                            margin: 0,
                          }}
                        >
                          {String(children).replace(/\n$/, "")}
                        </SyntaxHighlighter>
                      </div>
                    </div>
                  ) : (
                    <code className="text-cyan-400 bg-zinc-900/90 px-1.5 py-0.5 rounded border border-zinc-800 font-mono text-[13px] mx-0.5 select-all" {...props}>
                      {children}
                    </code>
                  );
                },
                // Refined layout defaults for Markdown paragraph structures
                p: ({ children }) => <p className="mb-3 last:mb-0 text-zinc-300">{children}</p>,
                ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1 text-zinc-300">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1 text-zinc-300">{children}</ol>,
              }}
            >
              {message.answer}
            </ReactMarkdown>
          </div>

          {/* Reference Source Segments */}
          {message.sources?.map((src, index) => (
  <div
    key={index}
    className="mt-3 rounded-lg border border-zinc-700 bg-zinc-900"
  >
    <div className="px-3 py-2 border-b border-zinc-700 text-xs text-cyan-300">
      {src.file}
      <br />
      Function: {src.function}
      <br />
      Lines: {src.start_line} - {src.end_line}
    </div>

  
  </div>
))}

        </div>
      </div>

    </div>
  );
}

export default ChatMessage;