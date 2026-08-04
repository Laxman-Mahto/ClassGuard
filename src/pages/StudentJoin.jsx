import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function StudentJoin({ onJoined }) {
  const [joinCode, setJoinCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Step 1: find the session by join code
    const { data: session, error: sessionError } = await supabase
      .from("sessions")
      .select("*")
      .eq("join_code", joinCode.toUpperCase().trim())
      .single();

    if (sessionError || !session) {
      setError("Invalid join code. Please check with your teacher.");
      setLoading(false);
      return;
    }

    // Step 2: detect device type
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const deviceType = isIOS ? "ios" : "android";

    // Step 3: create a participant row
    const { data: participant, error: participantError } = await supabase
      .from("participants")
      .insert({
        session_id: session.id,
        status: "active",
        device_type: deviceType,
        name: name ,
      })
      .select()
      .single();

    if (participantError) {
      setError(participantError.message);
      setLoading(false);
      return;
    }

    // Step 4: fetch the questions for this session
    const { data: questions, error: questionsError } = await supabase
      .from("questions")
      .select("*")
      .eq("session_id", session.id)
      .order("order_index", { ascending: true });

    if (questionsError) {
      setError(questionsError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    onJoined({ session, participant, questions, name });
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-2xl shadow-md p-6 space-y-4"
      >
        <h1 className="text-lg font-semibold text-gray-800">Join test</h1>

        <div>
          <label className="text-sm text-gray-500">Your name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full mt-1 p-2 border border-gray-300 rounded-lg"
            placeholder="Riya Sharma"
          />
        </div>

        <div>
          <label className="text-sm text-gray-500">Join code</label>
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            required
            className="w-full mt-1 p-2 border border-gray-300 rounded-lg tracking-widest uppercase"
            placeholder="X7K2QP"
            maxLength={6}
          />
        </div>

        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-2 rounded-lg">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-600 text-white py-2 rounded-lg font-medium disabled:opacity-50"
        >
          {loading ? "Joining..." : "Join test"}
        </button>
      </form>
    </div>
  );
}