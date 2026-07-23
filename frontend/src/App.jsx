import { useState, useEffect } from "react";
import nodeApi from "./api/nodeApi";
import aiApi from "./api/aiApi";
import Header from "./components/Header.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import ChatInput from "./components/ChatInput.jsx";
import RepoPanel from "./components/RepoPanel.jsx";
import ActionButtons from "./components/ActionButtons.jsx";
import GraphPanel from "./components/GraphPanel.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx"; 
import { getLayoutedElements } from "./utils/layoutGraph";
import toast from "react-hot-toast";

function App() {
  const [repo, setRepo] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [user, setUser] = useState(null);
  const [repositories, setRepositories] = useState([]);
  const [activeRepo, setActiveRepo] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [memorySummary, setMemorySummary] = useState("");
  const [repoSummary, setRepoSummary] = useState("");



 const loadMemory = async (repoId) => {
  if (!repoId) return;

  const res = await nodeApi.get(
    `/api/memory/${repoId}`,
    {
      withCredentials: true,
    }
  );

  const dbMessages = res.data.messages || [];

  const formattedMessages = [];

  for (let i = 0; i < dbMessages.length; i += 2) {
    const userMessage = dbMessages[i];
    const assistantMessage = dbMessages[i + 1];

    formattedMessages.push({
      question: userMessage?.content || "",
      answer: assistantMessage?.content || "",
      sources: [],
      createdAt: userMessage?.createdAt,
    });
  }

  setMessages(formattedMessages);
  setMemorySummary(res.data.memorySummary || "");
  setRepoSummary(res.data.repoSummary || "");
};

  const allFiles = [
    ...new Set(
      messages.flatMap((msg) =>
        msg.sources ? msg.sources.map((src) => src.file) : [],
      ),
    ),
  ];

  useEffect(() => {
    if (!user) return;

    loadRepositories();
    loadActiveRepo();
   loadMemory(activeRepo?._id)
  
    

  }, [user]);

  
  const loadRepositories = async () => {
    const res = await nodeApi.get("/api/repos", {
      withCredentials: true,
    });
   

    setRepositories(res.data.repositories || []);
  };

  const loadActiveRepo = async () => {
    const res = await nodeApi.get("/api/repos/active", {
      withCredentials: true,
    });
    

    const repo = res.data.repo;

    if (repo) {
      setActiveRepo(repo);
      await loadMemory(repo._id);
    } else {
      setActiveRepo(null);
    }
  };
const checkAuth = async () => {
    try {
        const res = await nodeApi.get(
            '/api/auth/check-auth',
            {
                withCredentials: true,
            }
        );

        setUser(res.data.user);
    } catch {
        setUser(null);
    }
};
  useEffect(() => {
    checkAuth();
}, []);
 

 

  // Callback to cleanly set application repo context when Header cloning operations complete
  const handleCloneSuccess = async (data) => {
    if (!data) return;

      await loadRepositories();

    if (data.repo) {
      setRepo(data.repo);
    }

    if (data.repositories) {
      setRepositories(data.repositories);

    }
  };
  async function askQuestion() {
    if (!repo || !question) return;

    // 1. Flush previous graph configurations to prep canvas for incoming query telemetry
    setNodes([]);
    setEdges([]);

    // 2. Stage new placeholder block in the thread window
    setMessages((prev) => [
      ...prev,
      {
        question,
        answer: "",
        sources: [],
      },
    ]);

    try {
      const res = await fetch(`${aiApi.defaults.baseURL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          repo_name: repo,
          question,
          repo_summary: repoSummary,

          memory_summary: memorySummary,

          recent_messages: messages.flatMap((msg)=>[
  {
    role:"user",
    content:msg.question
  },
  {
    role:"assistant",
    content:msg.answer
  }
]),
        }),
      });

      if (!res.ok) {
        throw new Error(`Execution error: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");

      let buffer = "";
      let currentAnswer = "";
      let currentSources = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop();

        for (let line of lines) {
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.replace("data: ", "");
          let event;
          try {
            event = JSON.parse(jsonStr);
          } catch (e) {
            console.warn("Skipping partial chunk block:", jsonStr);
            continue;
          }

          // ==========================================
          // 1. SOURCES PROCESSING
          // ==========================================
          if (event.type === "sources") {
            currentSources = event.sources || [];
            setMessages((prev) => {
              const updated = [...prev];
              if (updated.length > 0) {
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  sources: currentSources,
                };
              }
              return updated;
            });
          }

          // ==========================================
          // 2. REALTIME TOKEN PROCESSING
          // ==========================================
          if (event.type === "token") {
            currentAnswer += event.content || "";
            setMessages((prev) => {
              const updated = [...prev];
              if (updated.length > 0) {
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  answer: currentAnswer,
                };
              }
              return updated;
            });
          }

          // ==========================================
          // 3. ARCHITECTURE CANVAS PLOTTING
          // ==========================================
          // ==========================================
          if (event.type === "graph") {
            console.log("GRAPH EVENT:", event);
            console.log("GRAPH EDGES:", event.edges);

            const graphEdges = Array.isArray(event.edges) ? event.edges : [];
            const nodeSet = new Set();

            const normalizedEdges = graphEdges
              .map((edge) => {
                const source = String(edge.source || edge.from || "").trim();

                const target = String(edge.target || edge.to || "").trim();

                if (!source || !target) return null;

                nodeSet.add(source);
                nodeSet.add(target);

                return {
                  source,
                  target,
                  label: edge.label || "",
                };
              })
              .filter(Boolean);

            const reactNodes = [...nodeSet].map((nodeName, index) => {
              let bg = "#1e293b";

              if (/\.(py|js|jsx|ts|tsx)$/i.test(nodeName)) {
                bg = "#0284c7";
              } else if (nodeName.startsWith("/")) {
                bg = "#059669";
              } else {
                bg = "#ea580c";
              }

              return {
                id: nodeName,
                data: { label: nodeName },
                position: {
                  x: (index % 3) * 240 + 40,
                  y: Math.floor(index / 3) * 140 + 40,
                },
                style: {
                  background: bg,
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: "10px",
                  padding: "12px",
                  fontSize: "11px",
                  fontFamily: "monospace",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                  width: 180,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  textAlign: "center",
                },
              };
            });

            const reactEdges = normalizedEdges.map((edge, index) => ({
              id: `e-${index}`,

              source: edge.source,

              target: edge.target,

              labelStyle: {
                fill: "#f8fafc",
                fontSize: 11,
                fontWeight: 600,
              },

              labelBgStyle: {
                fill: "#1e293b",
                fillOpacity: 0.9,
              },

              labelBgPadding: [8, 4],

              labelBgBorderRadius: 8,
              animated: true,

              type: "smoothstep",

              style: {
                stroke: "#06b6d4",
                strokeWidth: 2,
              },

              markerEnd: {
                type: "arrowclosed",
              },
            }));

            const layout = getLayoutedElements(reactNodes, reactEdges);
            setNodes(layout.nodes);
            setEdges(layout.edges);

            console.log("REACT NODES:", reactNodes);
            console.log("REACT EDGES:", reactEdges);
          }

          // ==========================================
          // 4. STREAM TERMINATION Lifecycle
          // ==========================================
          if (event.type === "done") {
            console.log("▲ RepoMind Engine Pipeline Transmission Complete.");
          }
        }
      }

      
      

      const memoryRes = await aiApi.post(
        "/update-memory",
        {
          old_summary: memorySummary,
          question,
          answer: currentAnswer.replace("$$GRAPH_DATA", ""),
        },
      );

      const updatedSummary = memoryRes.data.memorySummary;

      setMemorySummary(updatedSummary);

      // await loadMemory(activeRepo._id);

      await nodeApi.post(
        "/api/memory/conversation",
        {
          repository: activeRepo._id,
          question,
          answer: currentAnswer.replace("$$GRAPH_DATA", ""),
          memorySummary: updatedSummary,
        },
        {
          withCredentials: true,
        },
      );

    } catch (error) {
      console.error("FULL ERROR:", error);

  if (error.response) {
    console.log("Status:", error.response.status);
    console.log("Data:", error.response.data);
  } else if (error.request) {
    console.log("No response received");
    console.log(error.request);
  } else {
    console.log(error.message);
  }

  

    toast.error(error.message);
      setMessages((prev) => {
        const updated = [...prev];
        if (updated.length > 0) {
          updated[updated.length - 1].answer =
            "⚠️ **System transmission lost.** Failed to resolve backend network link context.";
        }
        return updated;
      });
    } finally {
      setQuestion("");
    }
  }

  // CONDITION A: Handle unauthenticated user state paths smoothly with dynamic toggle transitions
  if (!user) {
    return (
      <div className="relative">
        {authMode === "login" ? (
          <Login setUser={setUser} />
        ) : (
          <Register setUser={setUser} />
        )}

        {/* Absolute Mode Selection Trigger Bar positioned under form controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 text-center font-mono text-xs">
          <span className="text-zinc-500">
            {authMode === "login"
              ? "New terminal operator?"
              : "Already configured credentials?"}
          </span>{" "}
          <button
            onClick={() =>
              setAuthMode(authMode === "login" ? "register" : "login")
            }
            className="text-cyan-400 font-bold hover:text-cyan-300 underline underline-offset-4 transition-colors"
          >
            {authMode === "login" ? "Provision Account" : "Access Console"}
          </button>
        </div>
      </div>
    );
  }
  console.log("Repositories:", repositories);
  console.log("Active Repo:", activeRepo);
  // CONDITION B: Verified Session Platform Layout
  return (
    <div className="h-screen w-screen flex flex-col bg-[#090a0f] text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200 overflow-hidden">
      {/* Premium Header Container - Now managing remote clone responses */}
      <div className="relative z-20 border-b border-zinc-800/60 bg-zinc-950/40 backdrop-blur-md">
        <Header onCloneSuccess={handleCloneSuccess} />
      </div>

      {/* Main Workspace Frame */}
      <div className="flex flex-1 w-full overflow-hidden relative z-10">
        {/* Left-aligned Navigation & File Sidebar */}
        <aside className="w-64 flex-shrink-0 border-r border-zinc-800/50 bg-[#0c0d14]/70 backdrop-blur-sm hidden md:block">
          <Sidebar files={allFiles} />
        </aside>

        {/* Central Operations Workspace */}
        <main className="flex flex-col flex-1 min-w-0 bg-[#0d0e16]/30">
          {/* Controls Hub (Repository Targeting & Actions) */}
          <div className="p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border-b border-zinc-800/40 bg-[#0f111a]/40 backdrop-blur-sm">
            <div className="flex-1 max-w-xl">
              <RepoPanel
                repositories={repositories}
                activeRepo={activeRepo}
                onSelectRepo={async (repo) => {
                  setActiveRepo(repo);
                  setRepo(repo.name);

                  await nodeApi.patch(
                    `/api/repos/${repo._id}/active`,
                    {},
                    {
                      withCredentials: true,
                    },
                  );

                  await loadMemory(repo._id);
                }}
              />
            </div>
            <div className="flex items-center gap-2">
           <ActionButtons
    activeRepo={activeRepo}
    setMessages={setMessages}
    setRepositories={setRepositories}
    setActiveRepo={setActiveRepo}
/>
            </div>
          </div>

          {/* Core Interactive Split Display */}
          <div className="flex flex-1 w-full overflow-hidden">
            {/* Contextual AI Chat Segment */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#0a0b10]/40 relative">
              <div className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar">
                <ChatWindow messages={messages} />
              </div>

              {/* Bottom Integrated Control Input Bar */}
              <div className="p-4 border-t border-zinc-800/60 bg-[#0d0f16]/80 backdrop-blur-md">
                <ChatInput
                  repo={repo}
                  setRepo={setRepo}
                  question={question}
                  setQuestion={setQuestion}
                  askQuestion={askQuestion}
                />
              </div>
            </div>

            {/* Visual Engineering Blueprint (Graph Panel) */}
            <section className="w-[450px] lg:w-[520px] h-full flex flex-col border-l border-zinc-800/60 bg-[#0b0c12]/90 backdrop-blur-sm shadow-2xl relative">
              <div className="absolute top-3 left-4 z-20 flex items-center gap-2 pointer-events-none">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[11px] uppercase tracking-widest font-mono text-zinc-400 font-semibold">
                  Architecture Canvas
                </span>
              </div>
              <div className="w-full h-full min-h-[300px] min-w-[300px] relative z-10">
                <GraphPanel nodes={nodes} edges={edges} />
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
