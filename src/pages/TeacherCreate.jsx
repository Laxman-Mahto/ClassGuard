import { useState } from "react";
import { supabase } from "../supabaseClient";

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

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const joinCode = generateJoinCode();

    // Step 1: create the session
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

    // Step 2: upload any files, then build question rows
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
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 text-center max-w-sm w-full">
          <p className="text-gray-500 mb-2">Test created</p>
          <p className="text-4xl font-bold tracking-widest text-teal-600 mb-4">
            {createdCode}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Share this code with your class to join
          </p>
          <button
            onClick={() => onCreated(createdSession)}
            className="w-full bg-teal-600 text-white py-2 rounded-lg font-medium"
          >
            Go to live dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl shadow-md p-6 mt-6 space-y-4"
      >
        <h1 className="text-lg font-semibold text-gray-800">Create test</h1>

        <div>
          <label className="text-sm text-gray-500">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full mt-1 p-2 border border-gray-300 rounded-lg"
            placeholder="DSA Test"
          />
        </div>

        <div>
          <label className="text-sm text-gray-500">Duration (minutes)</label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            required
            className="w-full mt-1 p-2 border border-gray-300 rounded-lg"
          />
        </div>

        <div>
          <label className="text-sm text-gray-500 mb-1 block">Questions</label>
          {questions.map((q, i) => (
            <div key={i} className="mb-3 p-3 border border-gray-200 rounded-lg">
              <div className="flex gap-2 mb-2">
                <textarea
                  value={q.text}
                  onChange={(e) => updateQuestionText(i, e.target.value)}
                  className="flex-1 p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder={`Question ${i + 1} (text — optional if using a photo)`}
                  rows={2}
                />
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeQuestion(i)}
                    className="text-red-500 text-sm"
                  >
                    ✕
                  </button>
                )}
              </div>
              <label className="text-xs text-gray-500 block mb-1">
                Or attach a photo/PDF
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => updateQuestionFile(i, e.target.files[0])}
                className="text-xs text-gray-600 w-full"
              />
              {q.file && (
                <p className="text-xs text-teal-600 mt-1">{q.file.name}</p>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addQuestion}
            className="text-teal-600 text-sm font-medium"
          >
            + Add question
          </button>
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
          {loading ? "Creating..." : "Create test"}
        </button>
      </form>
    </div>
  );
}