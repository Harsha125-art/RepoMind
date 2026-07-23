import { useState } from "react";
import nodeApi from "../api/nodeApi";

export default function Register({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault(); // Prevents page reload
    if (!email || !password || isLoading) return;

    try {
      setIsLoading(true);
      setStatusMessage("");
      setIsError(false);

      const res = await nodeApi.post(
        "/api/auth/register",
        {
          name,
          email,
          password,
        },
        {
          withCredentials: true,
        },
      );

      // Handle successful registry feedback
      setStatusMessage(
        res.data.message || "Identity sequence established successfully.",
      );

      // Auto-login pipeline mapping matching your session hook requirements
      if (res.data.success) {
        setStatusMessage(res.data.message);

        localStorage.setItem("user", JSON.stringify(res.data.user));

        setTimeout(() => {
          setUser(res.data.user);
        }, 800);
      }
    } catch (err) {
      console.error("Registry pipeline connection intercept failure:", err);
      setIsError(true);
      setStatusMessage(
        err.response?.data?.message ||
          "Registration rejected. Identity schema mismatch.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-[#06070a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/20 via-[#07080c] to-[#040507] p-4 relative overflow-hidden select-none">
      {/* Background Decorative Matrix Cyber Grid Glow Ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Glassmorphic Terminal Container */}
      <div className="w-full max-w-md p-8 rounded-2xl bg-[#090a0f]/80 border border-zinc-900/80 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl relative z-10">
        {/* Top Header Identity Brand Layer */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.3)] mb-4">
            <span className="text-sm font-black font-mono tracking-tighter text-zinc-900">
              RM
            </span>
          </div>
          <h2 className="text-xl font-bold font-sans text-zinc-100 tracking-tight">
            Provision New Identity
          </h2>
          <p className="text-xs text-zinc-500 font-mono mt-1.5 uppercase tracking-wider">
            Register RepoMind Node Allocation
          </p>
        </div>

        {/* Core Operational Request Form */}
        <form onSubmit={handleRegisterSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-widest block pl-1">
              Display Name
            </label>

            <input
              type="text"
              placeholder="Harsha"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="w-full px-4 py-3 bg-zinc-950/50 border border-zinc-900 rounded-xl font-mono text-xs text-zinc-200 placeholder-zinc-700 outline-none transition-all duration-200 focus:border-cyan-500/50"
              required
            />
          </div>

          {/* Identity Email Box Field Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-widest block pl-1">
              Network Target Mail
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

          {/* Secure Cryptographic Passphrase Field Input */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-widest block pl-1">
              Secure Keyphrase Token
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

          {/* Dynamic Telemetry Status / Error Messenger Hub */}
          {statusMessage && (
            <div
              className={`p-3 rounded-lg border font-mono text-[11px] leading-relaxed tracking-tight ${
                isError
                  ? "bg-red-500/5 border-red-500/20 text-red-400"
                  : "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
              }`}
            >
              {isError ? "⚡ CRITICAL EXCEPTION: " : "📡 STATUS: "}{" "}
              {statusMessage}
            </div>
          )}

          {/* Form Core Action Compilation Execution Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 mt-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-zinc-900 disabled:to-zinc-900 text-zinc-100 disabled:text-zinc-600 text-xs font-bold font-sans tracking-wider uppercase rounded-xl transition-all duration-150 shadow-lg disabled:shadow-none relative overflow-hidden"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-mono text-[11px] lowercase tracking-normal">
                  Compiling profile metadata...
                </span>
              </div>
            ) : (
              "Initialize System Account"
            )}
          </button>
        </form>

        {/* Base Structural Footer Layer */}
        <div className="mt-8 pt-4 border-t border-zinc-900/60 text-center text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
          Secured Transport Allocation Terminal
        </div>
      </div>
    </div>
  );
}
