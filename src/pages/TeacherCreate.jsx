import { useState } from "react";
import { supabase } from "../supabaseClient";
import { ShieldCheck, Plus, X, Upload, Copy, Check } from "lucide-react";

function generateJoinCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function TeacherCreate({ teacherId, onCreated }) {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(40);
  const [questions, setQuestions] = useState([{ text: "", file: null }]);
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState(null);
  const [createdSession, setCreatedSession] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  function updateQuestionText(index, value) {
    const updated = [...questions];
    updated[index].text = value;
    setQuestions(updated);
  }

  function updateQuestionFile(index, file) {
    const updated = [...questions];
    updated[index].file = file;
    setQuestions(updated);
  }

  function addQuestion() {
    setQuestions([...questions, { text: "", file: null }]);
  }

  function removeQuestion(index) {
    setQuestions(questions.filter((_, i) => i !== index));
  }

  function copyCode() {
    navigator.clipboard.writeText(createdCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const joinCode = generateJoinCode();

    const { data: session, error: sessionError } = await supabase
      .from("sessions")
      .insert({
        title,
        duration_minutes: duration,
        join_code: joinCode,
        status: "pending",
        teacher_id: teacherId,
      })
      .select()
      .single();

    if (sessionError) {
      setError(sessionError.message);
      setLoading(false);
      return;
    }

    const validQuestions = questions.filter(
      (q) => q.text.trim() !== "" || q.file
    );

    const questionRows = [];

    for (let i = 0; i < validQuestions.length; i++) {
      const q = validQuestions[i];
      let imageUrl = null;

      if (q.file) {
        const fileExt = q.file.name.split(".").pop();
        const filePath = `${session.id}/${Date.now()}-${i}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("question-files")
          .upload(filePath, q.file);

        if (uploadError) {
          setError(`File upload failed: ${uploadError.message}`);
          setLoading(false);
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from("question-files")
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      questionRows.push({
        session_id: session.id,
        question_text: q.text || null,
        image_url: imageUrl,
        order_index: i,
      });
    }

    const { error: questionsError } = await supabase
      .from("questions")
      .insert(questionRows);

    if (questionsError) {
      setError(questionsError.message);
      setLoading(false);
      return;
    }

    setCreatedCode(joinCode);
    setCreatedSession(session);
    setLoading(false);
  }

  if (createdCode) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 w-full max-w-sm bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-center backdrop-blur-sm">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={22} className="text-[#0a0a0f]" strokeWidth={2.5} />
          </div>
          <p className="text-gray-400 text-sm mb-2">Test created</p>
          <div className="flex items-center justify-center gap-2 mb-1">
            <p className="text-4xl font-extrabold tracking-widest bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
              {createdCode}
            </p>
            <button
              onClick={copyCode}
              className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-white/30 transition text-gray-400 hover:text-white"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-8">
            Share this code with your class to join
          </p>
          <button
            onClick={() => onCreated(createdSession)}
            className="w-full bg-white text-[#0a0a0f] font-semibold py-2.5 rounded-xl hover:bg-gray-200 transition"
          >
            Go to live dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 p-4 relative overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[110px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div className="flex items-center gap-2 mt-6 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
            <ShieldCheck size={16} className="text-[#0a0a0f]" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-extrabold tracking-tight bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
            CLASSGUARD
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white/[0.03] border border-white/10 rounded-2xl p-6 mb-8 backdrop-blur-sm space-y-5"
        >
          <h1 className="text-lg font-semibold text-white">Create test</h1>

          <div>
            <label className="text-xs text-gray-500 font-medium">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full mt-1.5 p-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-violet-400/50 transition"
              placeholder="DSA Test"
            />
          </div>

          <div>
            <label className="text-xs text-gray-500 font-medium">
              Duration (minutes)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              required
              className="w-full mt-1.5 p-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-white focus:outline-none focus:border-violet-400/50 transition"
            />
          </div>

          <div>
            <label className="text-xs text-gray-500 font-medium mb-2 block">
              Questions
            </label>
            {questions.map((q, i) => (
              <div
                key={i}
                className="mb-3 p-3.5 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex gap-2 mb-2.5">
                  <textarea
                    value={q.text}
                    onChange={(e) => updateQuestionText(i, e.target.value)}
                    className="flex-1 p-2.5 bg-white/[0.03] border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-400/50 transition"
                    placeholder={`Question ${i + 1} (text — optional if using a photo)`}
                    rows={2}
                  />
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(i)}
                      className="text-gray-500 hover:text-red-400 transition flex-shrink-0"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer hover:text-gray-300 transition w-fit">
                  <Upload size={13} />
                  Attach a photo or PDF
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => updateQuestionFile(i, e.target.files[0])}
                    className="hidden"
                  />
                </label>
                {q.file && (
                  <p className="text-xs text-cyan-300 mt-1.5">{q.file.name}</p>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addQuestion}
              className="flex items-center gap-1.5 text-violet-300 text-sm font-medium hover:text-violet-200 transition"
            >
              <Plus size={15} />
              Add question
            </button>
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
            {loading ? "Creating..." : "Create test"}
          </button>
        </form>
      </div>
    </div>
  );
}