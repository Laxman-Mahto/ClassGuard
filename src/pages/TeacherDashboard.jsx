import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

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
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (showSummary) {
    const totalStudents = participants.length;
    const flaggedCount = participants.filter((p) => flagCountFor(p.id) > 0).length;
    const removedCount = participants.filter((p) => p.status === "removed").length;
    const cleanCount = totalStudents - flaggedCount;

    return (
      <div className="min-h-screen bg-gray-50 p-4 flex flex-col items-center">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-2xl shadow-md p-6 mt-6 mb-6">
            <h1 className="text-lg font-semibold text-gray-800 mb-1">
              Test summary
            </h1>
            <p className="text-sm text-gray-500 mb-6">{session.title}</p>

            <div className="grid grid-cols-4 gap-3 mb-6">
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-gray-800">{totalStudents}</p>
                <p className="text-xs text-gray-500">Students</p>
              </div>
              <div className="bg-green-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-green-600">{cleanCount}</p>
                <p className="text-xs text-gray-500">Clean</p>
              </div>
              <div className="bg-red-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-red-600">{flaggedCount}</p>
                <p className="text-xs text-gray-500">Flagged</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-amber-600">{removedCount}</p>
                <p className="text-xs text-gray-500">Removed</p>
              </div>
            </div>

            <button
              onClick={() => onEnded && onEnded()}
              className="w-full bg-teal-600 text-white py-2 rounded-lg font-medium"
            >
              Create a new test
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-md font-semibold text-gray-800 mb-3">
              Per-student breakdown
            </h2>
            <div className="space-y-2 mb-6">
              {participants.map((p) => {
                const flags = flagCountFor(p.id);
                return (
                  <div
                    key={p.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.status}</p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        flags > 0 ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      {flags > 0 ? `${flags} flag${flags > 1 ? "s" : ""}` : "clean"}
                    </span>
                  </div>
                );
              })}
            </div>

            <h2 className="text-md font-semibold text-gray-800 mb-3">
              Full event log
            </h2>
            <div className="space-y-2">
              {events.length === 0 && (
                <p className="text-sm text-gray-400">No events recorded.</p>
              )}
              {events.map((e) => {
                const p = participants.find((p) => p.id === e.participant_id);
                return (
                  <div
                    key={e.id}
                    className="text-sm bg-gray-50 p-2 rounded-lg text-gray-600"
                  >
                    <span className="font-medium">{p?.name || "Unknown"}</span> —{" "}
                    {readableEvent(e)} —{" "}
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
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="flex justify-between items-center mb-4 max-w-2xl">
        <div>
          <h1 className="text-lg font-semibold text-gray-800">
            Live monitoring
          </h1>
          <p className="text-xs text-gray-500">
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
              className="text-sm bg-teal-600 text-white px-3 py-1.5 rounded-lg disabled:opacity-50"
            >
              {starting ? "Starting..." : "Start test for everyone"}
            </button>
          )}
          <button
            onClick={endTest}
            disabled={ending}
            className="text-sm bg-gray-800 text-white px-3 py-1.5 rounded-lg disabled:opacity-50"
          >
            {ending ? "Ending..." : "End test"}
          </button>
        </div>
      </div>

      <div className="grid gap-3 max-w-2xl">
        {participants.map((p) => {
          const flags = flagCountFor(p.id);
          return (
            <div
              key={p.id}
              className={`flex justify-between items-center p-4 rounded-xl ${
                flags > 0 ? "bg-red-100" : "bg-white"
              } shadow-sm`}
            >
              <div>
                <p className="font-medium text-gray-800">{p.name}</p>
                <p className="text-xs text-gray-500">
                  {p.device_type} · {p.status}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`text-sm font-semibold ${
                    flags > 0 ? "text-red-600" : "text-gray-400"
                  }`}
                >
                  {flags > 0 ? `${flags} flag${flags > 1 ? "s" : ""}` : "clear"}
                </div>
                {p.status === "active" && (
                  <button
                    onClick={() => removeStudent(p.id)}
                    className="text-xs bg-red-600 text-white px-2 py-1 rounded-lg"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="text-md font-semibold text-gray-800 mt-8 mb-2">
        Event log
      </h2>
      <div className="space-y-2 max-w-2xl">
        {events.map((e) => {
          const p = participants.find((p) => p.id === e.participant_id);
          return (
            <div
              key={e.id}
              className="text-sm bg-white p-2 rounded-lg shadow-sm text-gray-600"
            >
              <span className="font-medium">{p?.name || "Unknown"}</span> —{" "}
              {readableEvent(e)} —{" "}
              {new Date(e.created_at).toLocaleTimeString()}
            </div>
          );
        })}
      </div>
    </div>
  );
}