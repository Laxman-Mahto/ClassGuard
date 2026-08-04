import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { supabase } from "./supabaseClient";
import Landing from "./pages/Landing";
import TeacherAuth from "./pages/TeacherAuth";
import TeacherCreate from "./pages/TeacherCreate";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentJoin from "./pages/StudentJoin";
import StudentExam from "./pages/StudentExam";

function TeacherFlow() {
  const [teacher, setTeacher] = useState(null);
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(false);

  async function handleLoggedIn(user) {
    setTeacher(user);
    setCheckingSession(true);

    const { data } = await supabase
      .from("sessions")
      .select("*")
      .eq("teacher_id", user.id)
      .in("status", ["pending", "active"])
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (data) {
      setSession(data);
    }
    setCheckingSession(false);
  }

  if (!teacher) {
    return <TeacherAuth onLoggedIn={handleLoggedIn} />;
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (!session) {
    return (
      <TeacherCreate
        teacherId={teacher.id}
        onCreated={(s) => setSession(s)}
      />
    );
  }

  return (
    <TeacherDashboard
      sessionId={session.id}
      onEnded={() => setSession(null)}
    />
  );
}

function StudentFlow() {
  const [examData, setExamData] = useState(null);

  if (!examData) {
    return <StudentJoin onJoined={setExamData} />;
  }

  return (
    <StudentExam
      session={examData.session}
      participant={examData.participant}
      questions={examData.questions}
    />
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/join" element={<StudentFlow />} />
        <Route path="/teacher" element={<TeacherFlow />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;