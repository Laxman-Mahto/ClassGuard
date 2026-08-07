import { useState } from "react";
import { supabase } from "../supabaseClient";
import { ShieldCheck } from "lucide-react";

export default function TeacherAuth({ onLoggedIn }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      if (data.user) {
        onLoggedIn(data.user);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      if (data.user) {
        onLoggedIn(data.user);
      }
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[110px]" />
      </div>

      <div className="relative z-10 flex items-center gap-2 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
          <ShieldCheck size={19} className="text-[#0a0a0f]" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
          CLASSGUARD
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-sm bg-white/[0.03] border border-white/10 rounded-2xl p-6 backdrop-blur-sm space-y-4"
      >
        <h1 className="text-lg font-semibold text-white">
          {mode === "login" ? "Teacher login" : "Teacher signup"}
        </h1>

        <div>
          <label className="text-xs text-gray-500 font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full mt-1.5 p-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-violet-400/50 transition"
          />
        </div>

        <div>
          <label className="text-xs text-gray-500 font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full mt-1.5 p-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white focus:outline-none focus:border-violet-400/50 transition"
          />
        </div>

        {error && (
          <div className="text-red-300 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-white text-[#0a0a0f] font-semibold py-2.5 rounded-xl hover:bg-gray-200 transition disabled:opacity-50"
        >
          {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>

        <p className="text-sm text-center text-gray-500">
          {mode === "login" ? (
            <>
              No account?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="text-violet-300 font-medium hover:text-violet-200 transition"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-violet-300 font-medium hover:text-violet-200 transition"
              >
                Log in
              </button>
            </>
          )}
        </p>
      </form>
    </div>
  );
}