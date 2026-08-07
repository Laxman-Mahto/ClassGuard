import { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseClient";
import { ShieldCheck, AlertTriangle } from "lucide-react";

export default function StudentExam({ session: initialSession, participant, questions }) {
  const [session, setSession] = useState(initialSession);
  const [timeLeft, setTimeLeft] = useState(initialSession.duration_minutes * 60);
  const [flagCount, setFlagCount] = useState(0);
  const [removed, setRemoved] = useState(false);
  const [started, setStarted] = useState(false);
  const [fullscreenExited, setFullscreenExited] = useState(false);

  const awayTimer = useRef(null);
  const awayStart = useRef(null);
  const fsExitStart = useRef(null);

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  useEffect(() => {
    const channel = supabase
      .channel("session-watch-" + session.id)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "sessions",
          filter: `id=eq.${session.id}`,
        },
        (payload) => {
          setSession(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session.id]);

  useEffect(() => {
    if (!started || !session.started_at) return;

    function updateTimeLeft() {
      const elapsed = Math.floor(
        (Date.now() - new Date(session.started_at).getTime()) / 1000
      );
      const remaining = session.duration_minutes * 60 - elapsed;
      setTimeLeft(remaining > 0 ? remaining : 0);
    }

    updateTimeLeft();
    const timer = setInterval(updateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [started, session.started_at, session.duration_minutes]);

  async function reportFlag(type, durationSeconds = null) {
    setFlagCount((prev) => prev + 1);
    console.log("FLAGGED:", type, durationSeconds ? `(${durationSeconds}s)` : "", new Date().toLocaleTimeString());

    await supabase.from("events").insert({
      session_id: session.id,
      participant_id: participant.id,
      event_type: type,
      duration_seconds: durationSeconds,
    });
  }

  useEffect(() => {
    if (!started) return;

    function handleVisibilityChange() {
      if (document.hidden) {
        awayStart.current = Date.now();
        awayTimer.current = setTimeout(() => {
          reportFlag("switched_app_or_tab");
        }, 3000);
      } else {
        if (awayTimer.current) {
          clearTimeout(awayTimer.current);
        }
        if (awayStart.current) {
          const seconds = Math.round((Date.now() - awayStart.current) / 1000);
          if (seconds >= 3) {
            reportFlag("returned_to_tab", seconds);
          }
          awayStart.current = null;
        }
        awayTimer.current = null;
      }
    }

    function handleFullscreenChange() {
      if (isIOS) return;
      if (!document.fullscreenElement) {
        fsExitStart.current = Date.now();
        setFullscreenExited(true);
        reportFlag("exited_fullscreen");
      } else {
        if (fsExitStart.current) {
          const seconds = Math.round((Date.now() - fsExitStart.current) / 1000);
          reportFlag("returned_to_fullscreen", seconds);
          fsExitStart.current = null;
        }
        setFullscreenExited(false);
      }
    }

    function handleResize() {
      const heightDrop = window.innerHeight < window.screen.height * 0.7;
      if (heightDrop && !document.hidden) {
        reportFlag("possible_split_screen");
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("resize", handleResize);
    };
  }, [started]);

  useEffect(() => {
    function handlePageHide() {
      fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/participants?id=eq.${participant.id}`,
        {
          method: "PATCH",
          keepalive: true,
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ status: "left" }),
        }
      );
    }

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [participant.id]);

  useEffect(() => {
    const channel = supabase
      .channel("participant-" + participant.id)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "participants",
          filter: `id=eq.${participant.id}`,
        },
        (payload) => {
          if (payload.new.status === "removed") {
            setRemoved(true);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [participant.id]);

  async function handleStart() {
    if (!isIOS && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch (err) {
        console.log("Fullscreen request failed:", err);
      }
    }
    setStarted(true);
  }

  async function handleReturnToFullscreen() {
    if (document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch (err) {
        console.log("Fullscreen request failed:", err);
      }
    }
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const Background = () => (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[110px]" />
    </div>
  );

  const Logo = () => (
    <div className="relative z-10 flex items-center gap-2 mb-8">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
        <ShieldCheck size={19} className="text-[#0a0a0f]" strokeWidth={2.5} />
      </div>
      <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
        CLASSGUARD
      </span>
    </div>
  );

  if (removed) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <Background />
        <div className="relative z-10 w-full max-w-sm bg-white/[0.03] border border-red-500/20 rounded-2xl p-8 text-center backdrop-blur-sm">
          <AlertTriangle className="mx-auto text-red-400 mb-3" size={28} />
          <p className="text-lg font-semibold text-red-300 mb-2">
            You have been removed from this test
          </p>
          <p className="text-sm text-gray-500">
            Please contact your teacher.
          </p>
        </div>
      </div>
    );
  }

  if (session.status === "ended") {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <Background />
        <div className="relative z-10 w-full max-w-sm bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-center backdrop-blur-sm">
          <p className="text-lg font-semibold text-white">
            This test has ended
          </p>
        </div>
      </div>
    );
  }

  if (session.status === "pending") {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <Background />
        <Logo />
        <div className="relative z-10 w-full max-w-sm bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-center backdrop-blur-sm">
          <h1 className="text-lg font-semibold text-white mb-2">
            {session.title}
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            {session.duration_minutes} minutes · {questions.length} questions
          </p>
          <div className="flex items-center justify-center gap-2 text-violet-300 text-sm font-medium">
            <span className="w-2 h-2 bg-violet-400 rounded-full animate-pulse"></span>
            Waiting for your teacher to start the test
          </div>
        </div>
      </div>
    );
  }

  if (session.status === "active" && !started) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <Background />
        <Logo />
        <div className="relative z-10 w-full max-w-sm bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-center backdrop-blur-sm">
          <h1 className="text-lg font-semibold text-white mb-2">
            {session.title}
          </h1>
          <p className="text-sm text-gray-500 mb-6">The test has started</p>

          {isIOS ? (
            <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg mb-5">
              Stay on this screen — leaving is recorded and reported to your
              teacher.
            </p>
          ) : (
            <p className="text-xs text-gray-400 bg-white/[0.03] border border-white/10 p-3 rounded-lg mb-5">
              Starting will enter fullscreen. Leaving fullscreen or switching
              apps is recorded and reported to your teacher.
            </p>
          )}

          <button
            onClick={handleStart}
            className="w-full bg-white text-[#0a0a0f] font-semibold py-2.5 rounded-xl hover:bg-gray-200 transition"
          >
            Begin test
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center p-4 relative overflow-hidden">
      <Background />
      <div className="relative z-10 w-full max-w-md bg-white/[0.03] border border-white/10 rounded-2xl p-6 mt-6 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-lg font-semibold text-white">{session.title}</h1>
          <div className="text-xl font-mono font-bold text-cyan-300">
            {minutes}:{seconds.toString().padStart(2, "0")}
          </div>
        </div>

        {fullscreenExited && !isIOS && (
          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex justify-between items-center gap-2">
            <span className="text-amber-300 text-sm">
              You're outside fullscreen — this is being recorded.
            </span>
            <button
              onClick={handleReturnToFullscreen}
              className="bg-amber-500 text-[#0a0a0f] text-xs font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap"
            >
              Return
            </button>
          </div>
        )}

        {flagCount > 0 && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-300 text-sm">
            {flagCount} suspicious event{flagCount > 1 ? "s" : ""} recorded
          </div>
        )}

        <div className="space-y-4">
          {questions.map((q, i) => (
            <div
              key={q.id}
              className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
            >
              <p className="text-sm text-gray-500 mb-1.5">Question {i + 1}</p>
              {q.question_text && (
                <p className="text-gray-100 mb-2">{q.question_text}</p>
              )}
              {q.image_url && (
                <img
                  src={q.image_url}
                  alt={`Question ${i + 1}`}
                  className="w-full rounded-lg border border-white/10"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}