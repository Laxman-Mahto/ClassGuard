import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { ShieldCheck, Play, Square, UserX } from "lucide-react";

export default function TeacherDashboard({ sessionId, onEnded }) {
  const [session, setSession] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [events, setEvents] = useState([]);
  const [ending, setEnding] = useState(false);
  const [starting, setStarting] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: s } = await supabase
        .from("sessions")
        .select("*")
        .eq("id", sessionId)
        .single();
      setSession(s);

      const { data: p } = await supabase
        .from("participants")
        .select("*")
        .eq("session_id", sessionId);
      setParticipants(p || []);

      const { data: e } = await supabase
        .from("events")
        .select("*")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false });
      setEvents(e || []);
    }
    load();

    const channel = supabase
      .channel("session-" + sessionId)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "events",
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          setEvents((prev) => [payload.new, ...prev]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "participants",
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          setParticipants((prev) => [...prev, payload.new]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "participants",
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          setParticipants((prev) =>
            prev.map((p) => (p.id === payload.new.id ? payload.new : p))
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "sessions",
          filter: `id=eq.${sessionId}`,
        },
        (payload) => {
          setSession(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId]);

  function flagCountFor(participantId) {
    return events.filter(
      (e) =>
        e.participant_id === participantId &&
        !e.event_type.startsWith("returned_")
    ).length;
  }

  function readableEvent(e) {
    const labels = {
      switched_app_or_tab: "Switched app / tab",
      exited_fullscreen: "Exited fullscreen",
      possible_split_screen: "Possible split-screen",
      returned_to_tab: "Returned to tab",
      returned_to_fullscreen: "Returned to fullscreen",
    };
    const label = labels[e.event_type] || e.event_type;
    if (e.duration_seconds != null) {
      return `${label} (gone ${e.duration_seconds}s)`;
    }
    return label;
  }

  async function removeStudent(participantId) {
    await supabase
      .from("participants")
      .update({ status: "removed" })
      .eq("id", participantId);
  }

  async function startTest() {
    setStarting(true);
    await supabase
      .from("sessions")
      .update({ status: "active", started_at: new Date().toISOString() })
      .eq("id", sessionId);
    setStarting(false);
  }

  async function endTest() {
    const confirmed = window.confirm(
      "End this test? Students will no longer be able to use their join code."
    );
    if (!confirmed) return;

    setEnding(true);
    await supabase
      .from("sessions")
      .update({ status: "ended" })
      .eq("id", sessionId);
    setEnding(false);
    setShowSummary(true);
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  const Header = () => (
    <div className="flex items-center gap-2 mb-6">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
        <ShieldCheck size={16} className="text-[#0a0a0f]" strokeWidth={2.5} />
      </div>
      <span className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
        CLASSGUARD
      </span>
    </div>
  );

  if (showSummary) {
    const totalStudents = participants.length;
    const flaggedCount = participants.filter((p) => flagCountFor(p.id) > 0).length;
    const removedCount = participants.filter((p) => p.status === "removed").length;
    const cleanCount = totalStudents - flaggedCount;

    return (
      <div className="min-h-screen bg-[#0a0a0f] text-gray-100 p-4 flex flex-col items-center relative overflow-hidden">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 w-full max-w-2xl mt-6">
          <Header />

          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 mb-6 backdrop-blur-sm">
            <h1 className="text-lg font-semibold text-white mb-1">
              Test summary
            </h1>
            <p className="text-sm text-gray-500 mb-6">{session.title}</p>

            <div className="grid grid-cols-4 gap-3 mb-6">
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-white">{totalStudents}</p>
                <p className="text-xs text-gray-500">Students</p>
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-emerald-300">{cleanCount}</p>
                <p className="text-xs text-gray-500">Clean</p>
              </div>
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-red-300">{flaggedCount}</p>
                <p className="text-xs text-gray-500">Flagged</p>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-amber-300">{removedCount}</p>
                <p className="text-xs text-gray-500">Removed</p>
              </div>
            </div>

            <button
              onClick={() => onEnded && onEnded()}
              className="w-full bg-white text-[#0a0a0f] font-semibold py-2.5 rounded-xl hover:bg-gray-200 transition"
            >
              Create a new test
            </button>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 mb-6 backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-white mb-3">
              Per-student breakdown
            </h2>
            <div className="space-y-2">
              {participants.map((p) => {
                const flags = flagCountFor(p.id);
                return (
                  <div
                    key={p.id}
                    className="flex justify-between items-center p-3 bg-white/[0.02] border border-white/5 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-white text-sm">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.status}</p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        flags > 0 ? "text-red-300" : "text-emerald-300"
                      }`}
                    >
                      {flags > 0 ? `${flags} flag${flags > 1 ? "s" : ""}` : "clean"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 mb-10 backdrop-blur-sm">
            <h2 className="text-sm font-semibold text-white mb-3">
              Full event log
            </h2>
            <div className="space-y-2">
              {events.length === 0 && (
                <p className="text-sm text-gray-600">No events recorded.</p>
              )}
              {events.map((e) => {
                const p = participants.find((p) => p.id === e.participant_id);
                return (
                  <div
                    key={e.id}
                    className="text-sm bg-white/[0.02] border border-white/5 p-2.5 rounded-lg text-gray-400"
                  >
                    <span className="font-medium text-gray-200">
                      {p?.name || "Unknown"}
                    </span>{" "}
                    — {readableEvent(e)} —{" "}
                    {new Date(e.created_at).toLocaleTimeString()}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 p-4 relative overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        <Header />

        <div className="flex justify-between items-center mb-5">
          <div>
            <h1 className="text-lg font-semibold text-white">
              Live monitoring
            </h1>
            <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  session.status === "active"
                    ? "bg-emerald-400 animate-pulse"
                    : session.status === "pending"
                    ? "bg-amber-400"
                    : "bg-gray-500"
                }`}
              />
              {session.status === "pending"
                ? "Waiting to start"
                : session.status === "active"
                ? "Test in progress"
                : "Ended"}
            </p>
          </div>
          <div className="flex gap-2">
            {session.status === "pending" && (
              <button
                onClick={startTest}
                disabled={starting}
                className="flex items-center gap-1.5 text-sm bg-white text-[#0a0a0f] font-semibold px-3.5 py-2 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              >
                <Play size={14} />
                {starting ? "Starting..." : "Start for everyone"}
              </button>
            )}
            <button
              onClick={endTest}
              disabled={ending}
              className="flex items-center gap-1.5 text-sm bg-white/5 border border-white/10 text-gray-300 font-medium px-3.5 py-2 rounded-lg hover:bg-white/10 transition disabled:opacity-50"
            >
              <Square size={13} />
              {ending ? "Ending..." : "End test"}
            </button>
          </div>
        </div>

        <div className="grid gap-2.5 mb-8">
          {participants.map((p) => {
            const flags = flagCountFor(p.id);
            return (
              <div
                key={p.id}
                className={`flex justify-between items-center p-4 rounded-xl border ${
                  flags > 0
                    ? "bg-red-500/[0.06] border-red-500/20"
                    : "bg-white/[0.03] border-white/10"
                }`}
              >
                <div>
                  <p className="font-medium text-white text-sm">{p.name}</p>
                  <p className="text-xs text-gray-500">
                    {p.device_type} · {p.status}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className={`text-sm font-semibold ${
                      flags > 0 ? "text-red-300" : "text-gray-600"
                    }`}
                  >
                    {flags > 0 ? `${flags} flag${flags > 1 ? "s" : ""}` : "clear"}
                  </div>
                  {p.status === "active" && (
                    <button
                      onClick={() => removeStudent(p.id)}
                      className="flex items-center gap-1 text-xs bg-red-500/10 border border-red-500/20 text-red-300 px-2.5 py-1.5 rounded-lg hover:bg-red-500/20 transition"
                    >
                      <UserX size={12} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {participants.length === 0 && (
            <p className="text-sm text-gray-600 text-center py-8">
              No students have joined yet.
            </p>
          )}
        </div>

        <h2 className="text-sm font-semibold text-white mb-3">Event log</h2>
        <div className="space-y-2 pb-10">
          {events.map((e) => {
            const p = participants.find((p) => p.id === e.participant_id);
            return (
              <div
                key={e.id}
                className="text-sm bg-white/[0.03] border border-white/10 p-2.5 rounded-lg text-gray-400"
              >
                <span className="font-medium text-gray-200">
                  {p?.name || "Unknown"}
                </span>{" "}
                — {readableEvent(e)} —{" "}
                {new Date(e.created_at).toLocaleTimeString()}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}