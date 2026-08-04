import { useNavigate } from "react-router-dom";
import { ShieldCheck, GraduationCap } from "lucide-react";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-teal-600 rounded-2xl mb-4">
          <ShieldCheck className="text-white" size={28} />
        </div>
        <h1 className="text-2xl font-bold text-gray-800">ClassGuard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Live exam monitoring for in-class tests
        </p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <button
          onClick={() => navigate("/join")}
          className="w-full bg-white border border-gray-200 shadow-sm rounded-2xl p-5 text-left flex items-center gap-4 hover:border-teal-400 transition"
        >
          <div className="w-11 h-11 bg-teal-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <GraduationCap className="text-teal-600" size={22} />
          </div>
          <div>
            <p className="font-medium text-gray-800">I'm a student</p>
            <p className="text-xs text-gray-500">Join a test with a code</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/teacher")}
          className="w-full bg-white border border-gray-200 shadow-sm rounded-2xl p-5 text-left flex items-center gap-4 hover:border-teal-400 transition"
        >
          <div className="w-11 h-11 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="text-gray-700" size={22} />
          </div>
          <div>
            <p className="font-medium text-gray-800">I'm a teacher</p>
            <p className="text-xs text-gray-500">Create and monitor a test</p>
          </div>
        </button>
      </div>
    </div>
  );
}