import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  GraduationCap,
  Eye,
  Lock,
  Zap,
  Smartphone,
} from "lucide-react";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 overflow-x-hidden relative">
      {/* Background: grid + glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-violet-600/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-[110px] animate-blob" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-600/10 rounded-full blur-[110px] animate-blob animation-delay-4000" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a0f]/40 to-[#0a0a0f]" />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <ShieldCheck size={19} className="text-[#0a0a0f]" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
              CLASSGUARD
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => navigate("/join")}
              className="text-sm text-gray-300 hover:text-white transition"
            >
              Join a test
            </button>
            <button
              onClick={() => navigate("/teacher")}
              className="text-sm bg-white text-[#0a0a0f] font-semibold px-4 py-2 rounded-lg hover:bg-gray-200 transition"
            >
              Teacher login
            </button>
          </div>
        </div>
      </header>

      <div className="h-[68px]" />

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 text-xs font-medium text-violet-300 bg-violet-500/10 border border-violet-400/20 px-3 py-1 rounded-full mb-7"
        >
          <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
          Live exam monitoring, built for the classroom
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6 leading-[1.05]"
        >
          Keep in-class tests
          <br />
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
            actually fair.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-gray-400 text-base sm:text-lg max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Questions on-screen, answers on paper. ClassGuard watches for tab
          switches, split-screen, and app-switching — live, so your teacher
          always knows what's really going on.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid sm:grid-cols-2 gap-4 max-w-xl mx-auto mb-16"
        >
          <motion.button
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/join")}
            className="group bg-white/[0.03] border border-white/10 hover:border-violet-400/50 hover:bg-white/[0.06] rounded-2xl p-5 text-left flex items-center gap-4 transition-colors"
          >
            <div className="w-11 h-11 bg-violet-400/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-violet-400/20 transition-colors">
              <GraduationCap className="text-violet-300" size={22} />
            </div>
            <div>
              <p className="font-semibold text-white">I'm a student</p>
              <p className="text-xs text-gray-500">Join a test with a code</p>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/teacher")}
            className="group bg-white/[0.03] border border-white/10 hover:border-cyan-400/50 hover:bg-white/[0.06] rounded-2xl p-5 text-left flex items-center gap-4 transition-colors"
          >
            <div className="w-11 h-11 bg-cyan-400/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-cyan-400/20 transition-colors">
              <ShieldCheck className="text-cyan-300" size={22} />
            </div>
            <div>
              <p className="font-semibold text-white">I'm a teacher</p>
              <p className="text-xs text-gray-500">Create and monitor a test</p>
            </div>
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-sm"
        >
          {[
            ["Zero install", "works in any browser"],
            ["Live sync", "flags appear instantly"],
            ["No student login", "join with just a name"],
          ].map(([a, b]) => (
            <div key={a} className="flex items-center gap-2">
              <span className="text-white font-semibold">{a}</span>
              <span className="text-gray-500">— {b}</span>
            </div>
          ))}
        </motion.div>
      </section>

      {/* About */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-white/[0.06]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="grid sm:grid-cols-[1fr_1.2fr] gap-10 items-start mb-16"
        >
          <div>
            <span className="text-xs font-semibold text-cyan-300 tracking-widest uppercase">
              Why it exists
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold mt-3 leading-tight">
              Trust shouldn't be
              <br />a guess.
            </h2>
          </div>
          <p className="text-gray-400 text-base leading-relaxed">
            Paper-based class tests are supposed to be simple — but phones
            make it easy to split the screen, flip to another app, or peek
            at answers while the teacher's back is turned. ClassGuard was
            built to close that gap. It doesn't grade or replace the exam —
            it just gives teachers real, live visibility into what's
            happening on every student's screen, so the teacher can act on
            what's actually true, not what they hope is true.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0 }}
            className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-colors"
          >
            <div className="w-10 h-10 bg-violet-400/10 rounded-lg flex items-center justify-center mb-4">
              <Eye className="text-violet-300" size={20} />
            </div>
            <h3 className="font-semibold text-white mb-2">Live detection</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Tab switches, app switches, split-screen, and fullscreen exits
              are flagged the instant they happen — with duration, so a
              2-second glance and a 2-minute disappearance never look the
              same.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-colors"
          >
            <div className="w-10 h-10 bg-cyan-400/10 rounded-lg flex items-center justify-center mb-4">
              <Zap className="text-cyan-300" size={20} />
            </div>
            <h3 className="font-semibold text-white mb-2">Instant alerts</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              No refreshing, no polling. The teacher's dashboard updates live
              the moment something happens, powered by real-time sync under
              the hood.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-colors"
          >
            <div className="w-10 h-10 bg-fuchsia-400/10 rounded-lg flex items-center justify-center mb-4">
              <Lock className="text-fuchsia-300" size={20} />
            </div>
            <h3 className="font-semibold text-white mb-2">Built to be honest</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              No student login required, no data sold, no false promise of
              being "cheat-proof." Just clear, live signal a teacher can act
              on in the room.
            </p>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-white/[0.06]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mb-14"
        >
          <span className="text-xs font-semibold text-violet-300 tracking-widest uppercase">
            Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold mt-3">How it works</h2>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-8 relative">
          <div className="hidden sm:block absolute top-6 left-0 right-0 h-px bg-gradient-to-r from-violet-500/40 via-cyan-500/40 to-transparent" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0 }}
            className="relative"
          >
            <span className="text-3xl font-extrabold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              01
            </span>
            <h3 className="font-semibold text-white mt-3 mb-2">
              Teacher creates a test
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Add questions as text or photos, set a duration, get a join
              code to share with the class.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="relative"
          >
            <span className="text-3xl font-extrabold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              02
            </span>
            <h3 className="font-semibold text-white mt-3 mb-2">
              Students join on their phone
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              No account needed — just a name and the code. Everyone waits
              together until the teacher starts.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="relative"
          >
            <span className="text-3xl font-extrabold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              03
            </span>
            <h3 className="font-semibold text-white mt-3 mb-2">
              Teacher watches, live
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Every switch, exit, or split-screen shows up instantly. Remove
              a student or end the test anytime.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/15 via-fuchsia-600/10 to-cyan-500/15 p-10 sm:p-14 text-center"
        >
          <Smartphone className="mx-auto text-cyan-300 mb-4" size={30} />
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">
            Ready for your next test?
          </h2>
          <p className="text-gray-400 mb-7 max-w-md mx-auto text-sm sm:text-base">
            Works on any phone browser — Android or iOS. No install required.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/join")}
              className="bg-white text-[#0a0a0f] font-semibold px-6 py-3 rounded-xl hover:bg-gray-200 transition"
            >
              Join a test
            </button>
            <button
              onClick={() => navigate("/teacher")}
              className="bg-white/10 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/20 transition"
            >
              Create a test
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center">
                <ShieldCheck size={13} className="text-[#0a0a0f]" strokeWidth={2.5} />
              </div>
              <span className="text-sm font-bold tracking-tight text-gray-300">
                CLASSGUARD
              </span>
            </div>
            <p className="text-xs text-gray-500">
              © 2026 ClassGuard. All rights reserved.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Laxman-Mahto"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/30 transition"
              aria-label="GitHub"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"/>
</svg>
            </a>
            <a
              href="https://www.linkedin.com/in/laxmanmahto/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/30 transition"
              aria-label="LinkedIn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.114 20.452H3.558V9h3.556v11.452z"/>
</svg>
            </a>
            <a
              href="https://x.com/ilaxmanmahto"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:border-white/30 transition"
              aria-label="X"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
</svg>
            </a>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
          <p className="text-xs text-gray-600 text-center sm:text-left">
            Built by Laxman Mahto
          </p>
        </div>
      </footer>
    </div>
  );
}