import { useState } from "react";

import nodeApi from "../api/nodeApi";

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLoginSubmit = async (e) => {
    e.preventDefault(); // Prevents full page reload
    if (!email || !password || isLoading) return;

    setIsLoading(true);
    setErrorMsg("");

    try {
      const res =await nodeApi.post(
  "/api/auth/login",
  {
    email,
    password,
  },
  {
    withCredentials: true,
  }
);

    if (res.data.success) {
    localStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
    );

    setUser(res.data.user);
} else {
        setErrorMsg("Authentication returned an invalid signature payload.");
      }
    } catch (err) {
      console.error("Login authorization terminal intercept failure:", err);
      setErrorMsg(
        err.response?.data?.detail || "Invalid system credentials. Connection terminated."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-[#06070a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/20 via-[#07080c] to-[#040507] p-4 relative overflow-hidden select-none">
      
      {/* Decorative Layer Background Cyber Grid Ring Ambient Blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Glassmorphic Control Console Core Box */}
      <div className="w-full max-w-md p-8 rounded-2xl bg-[#090a0f]/80 border border-zinc-900/80 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl relative z-10">
        
        {/* Upper Brand Signifier Label Layout */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.3)] mb-4">
            <span className="text-sm font-black font-mono tracking-tighter text-zinc-900">
              RM
            </span>
          </div>
          <h2 className="text-xl font-bold font-sans text-zinc-100 tracking-tight">
            Initialize Access Session
          </h2>
          <p className="text-xs text-zinc-500 font-mono mt-1.5 uppercase tracking-wider">
            RepoMind AI Node Identity Portal
          </p>
        </div>

        {/* Core Request Execution Form Block */}
        <form onSubmit={handleLoginSubmit} className="space-y-5">
          
          {/* Email Console Block Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-widest block pl-1">
              Identity Network Mail
            </label>
            <input
              type="email"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-900 rounded-xl font-mono text-xs text-zinc-200 placeholder-zinc-700 outline-none transition-all duration-200 focus:border-cyan-500/50 focus:bg-zinc-950/80 focus:shadow-[0_0_15px_rgba(6,182,212,0.05)] disabled:opacity-50"
              required
            />
          </div>

          {/* Password Masked Storage Console Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-widest block pl-1">
              Secret Hash Keyphrase
            </label>
            <input
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-900 rounded-xl font-mono text-xs text-zinc-200 placeholder-zinc-700 outline-none transition-all duration-200 focus:border-cyan-500/50 focus:bg-zinc-950/80 focus:shadow-[0_0_15px_rgba(6,182,212,0.05)] disabled:opacity-50"
              required
            />
          </div>

          {/* Dynamic Error Status System Console Alert */}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20 text-red-400 font-mono text-[11px] leading-relaxed tracking-tight">
              ⚡ SYSTEM ERROR: {errorMsg}
            </div>
          )}

          {/* Form Action Dispatch Node Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 mt-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-zinc-900 disabled:to-zinc-900 text-zinc-100 disabled:text-zinc-600 text-xs font-bold font-sans tracking-wider uppercase rounded-xl transition-all duration-150 shadow-lg disabled:shadow-none relative overflow-hidden"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-mono text-[11px] lowercase tracking-normal">Verifying security signatures...</span>
              </div>
            ) : (
              "Establish Secure Connection"
            )}
          </button>
        </form>

        {/* Minimalist Subtext Footer Terminal Notice */}
        <div className="mt-8 pt-4 border-t border-zinc-900/60 text-center text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
          Secured SHA-256 Transport Layer Node
        </div>

      </div>
    </div>
  );
}