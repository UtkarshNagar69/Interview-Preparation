import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

import {
  FiArrowRight,
  FiBarChart2,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiPlay,
  FiTarget,
  FiTrendingUp,
  FiZap,
  FiCode,
  FiTerminal,
  FiLayers,
  FiAward,
  FiMic,
  FiShield,
} from "react-icons/fi";

import Navbar from "../../components/user/Navbar";

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [analytics, setAnalytics] = useState({
    totalAttempts: 0,
    completedAttempts: 0,
    pendingAttempts: 0,
    averageScore: 0,
  });
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cursorVariant, setCursorVariant] = useState("default");

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const spotlightRef = useRef(null);
  const mousePos = useRef({ x: -200, y: -200 });
  const dotPos = useRef({ x: -200, y: -200 });
  const ringPos = useRef({ x: -200, y: -200 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener("mousemove", handleMouseMove);

    let frameId;
    const animateCursor = () => {
      dotPos.current.x += (mousePos.current.x - dotPos.current.x) * 0.35;
      dotPos.current.y += (mousePos.current.y - dotPos.current.y) * 0.35;

      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.14;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.14;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      frameId = window.requestAnimationFrame(animateCursor);
    };

    frameId = window.requestAnimationFrame(animateCursor);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  // Dashboard Data
  const getDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");

      const config = {
        headers: {
          authorization: `Bearer ${token}`,
        },
      };

      const [profile, stats, activity] = await Promise.allSettled([
        api.get("/users/profile", config),
        api.get("/attempts/analytics/my-analytics", config),
        api.get("/attempts/my-attempts", config),
      ]);

      if (profile.status === "fulfilled") {
        setUser(profile.value.data.user);
      }

      if (stats.status === "fulfilled") {
        setAnalytics(stats.value.data.analytics);
      }

      if (activity.status === "fulfilled") {
        setAttempts(activity.value.data.attempts || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDashboardData();
  }, []);

  const ringStyles =
    cursorVariant === "button"
      ? "h-14 w-14 border-sky-300 bg-sky-400/20 shadow-lg shadow-sky-400/30"
      : cursorVariant === "card"
        ? "h-12 w-12 border-blue-300/70 bg-blue-400/10"
        : "h-9 w-9 border-sky-300/50 bg-sky-400/5";

  const dotStyles =
    cursorVariant === "button"
      ? "h-3 w-3 bg-white shadow-md shadow-sky-300"
      : "h-2.5 w-2.5 bg-sky-300 shadow-sm shadow-sky-400";

  if (loading) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="relative z-10 flex flex-col items-center rounded-3xl border border-white/15 bg-slate-900/60 px-10 py-8 shadow-2xl backdrop-blur-2xl">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
          <p className="mt-4 text-sm text-slate-400">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  const averageScore = Math.round(analytics.averageScore || 0);
  const latestAttempt = attempts[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* Trailing Mouse Spotlight & Custom Cursor (Desktop) */}
      <div
        ref={spotlightRef}
        className="pointer-events-none fixed left-0 top-0 z-0 hidden h-96 w-96 rounded-full bg-sky-500/10 blur-3xl md:block"
      />
      <div
        ref={ringRef}
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden rounded-full border backdrop-blur-xs transition-[width,height,background-color,border-color] duration-200 md:block ${ringStyles}`}
      />
      <div
        ref={dotRef}
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden rounded-full transition-[width,height,background-color] duration-150 md:block ${dotStyles}`}
      />

      {/* Midnight Sapphire & Ice Blue Ambient Glows */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />

      {/* Minimalistic Background Icons */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        <FiCode className="absolute left-10 top-28 -rotate-12 text-6xl text-sky-300/10" />
        <FiTerminal className="absolute left-1/4 bottom-24 rotate-12 text-7xl text-blue-300/10" />
        <FiLayers className="absolute right-14 top-28 rotate-12 text-6xl text-sky-300/10" />
        <FiAward className="absolute right-1/4 bottom-16 -rotate-12 text-7xl text-blue-300/10" />
        <FiMic className="absolute left-1/2 top-20 -rotate-6 text-5xl text-white/5" />
        <FiShield className="absolute right-10 top-1/2 rotate-6 text-5xl text-white/5" />
      </div>

      <div className="relative z-20">
        <Navbar />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Glass Banner */}
        <section className="relative mb-8 flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8 md:flex-row md:items-end">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              Welcome back, {user?.fullName} 👋
            </span>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to ace your{" "}
              <span className="bg-linear-to-r from-sky-200 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
                next interview?
              </span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Practice interviews, improve your skills, and track your
              performance with AI-powered insights.
            </p>
          </div>

          <button
            type="button"
            onMouseEnter={() => setCursorVariant("button")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative flex w-fit items-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-500 via-blue-500 to-indigo-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:translate-y-0 active:scale-[0.97]"
            onClick={() => navigate("/interviews")}
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <FiPlay size={16} className="relative z-10" />
            <span className="relative z-10">Start Interview</span>
            <FiArrowRight
              size={16}
              className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5"
            />
          </button>
        </section>

        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Interviews */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-5 shadow-xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-slate-900/80 hover:shadow-sky-500/15"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/30 to-transparent" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-300 transition duration-300 group-hover:scale-110 group-hover:rotate-3">
              <FiTarget />
            </div>
            <p className="mt-5 text-xs font-medium text-slate-400">
              Total Interviews
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white">
              {analytics.totalAttempts}
            </p>
          </div>

          {/* Completed */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-5 shadow-xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-slate-900/80 hover:shadow-emerald-500/10"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-emerald-300/30 to-transparent" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <FiCheckCircle />
            </div>
            <p className="mt-5 text-xs font-medium text-slate-400">Completed</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white">
              {analytics.completedAttempts}
            </p>
          </div>

          {/* Average Score */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-5 shadow-xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-slate-900/80 hover:shadow-blue-500/15"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-blue-300/30 to-transparent" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-400/25 bg-blue-500/10 text-blue-300 transition duration-300 group-hover:scale-110 group-hover:rotate-3">
              <FiTrendingUp />
            </div>
            <p className="mt-5 text-xs font-medium text-slate-400">
              Average Score
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white">
              {averageScore}%
            </p>
          </div>

          {/* Pending */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-5 shadow-xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-amber-400/40 hover:bg-slate-900/80 hover:shadow-amber-500/10"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-amber-300/30 to-transparent" />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-300 transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <FiClock />
            </div>
            <p className="mt-5 text-xs font-medium text-slate-400">Pending</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-white">
              {analytics.pendingAttempts}
            </p>
          </div>
        </section>

        {/* Main */}
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Performance */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:border-white/25 lg:col-span-2"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/35 to-transparent" />

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Performance Overview
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Your interview performance
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                <FiBarChart2 />
              </div>
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full border-8 border-sky-500/15 bg-slate-950/50 shadow-inner">
                <div
                  className="absolute inset-1 rounded-full border-4 border-sky-400/80 border-r-transparent"
                  style={{
                    transform: `rotate(${averageScore * 1.8 - 45}deg)`,
                  }}
                />

                <div className="relative text-center">
                  <p className="text-3xl font-bold text-white">
                    {averageScore}%
                  </p>
                  <p className="text-[11px] font-medium text-sky-300">
                    Average
                  </p>
                </div>
              </div>

              <div>
                <p className="text-lg font-semibold text-white">
                  Keep practicing!
                </p>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                  Keep practicing interviews and improve your score with
                  AI-powered feedback.
                </p>

                <button
                  type="button"
                  onMouseEnter={() => setCursorVariant("button")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 underline-offset-4 transition hover:scale-105 hover:text-sky-200 hover:underline"
                  onClick={() => navigate("/performance")}
                >
                  View performance →
                </button>
              </div>
            </div>
          </div>

          {/* Practice */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-linear-to-br from-sky-500/15 via-blue-600/10 to-slate-900/75 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/45"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/50 to-transparent" />

            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-400/15 text-sky-300">
                <FiZap size={22} />
              </div>

              <h2 className="mt-5 text-xl font-bold text-white">
                Practice Interview
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Start a mock interview and improve your interview skills.
              </p>

              <button
                type="button"
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative mt-6 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-500 via-blue-500 to-indigo-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:translate-y-0 active:scale-[0.97]"
                onClick={() => navigate("/practice")}
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">Start Practice</span>
                <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="relative mt-6 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/30 to-transparent" />

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Recent Activity
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest interview activity
              </p>
            </div>

            <button
              type="button"
              onMouseEnter={() => setCursorVariant("button")}
              onMouseLeave={() => setCursorVariant("default")}
              className="text-xs font-semibold text-sky-300 underline-offset-4 transition hover:scale-105 hover:text-sky-200 hover:underline"
              onClick={() => navigate("/history")}
            >
              View all
            </button>
          </div>

          {latestAttempt ? (
            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4 backdrop-blur-md transition duration-200 hover:border-sky-400/35 hover:bg-slate-950/80 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
                  <FiCheckCircle />
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    {latestAttempt.interviewId?.title || "Interview"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {latestAttempt.status}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:gap-6">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  {latestAttempt.interviewId?.difficulty || "Practice"}
                </span>

                <span className="text-sm font-semibold text-emerald-300">
                  {latestAttempt.score || 0}%
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/40 p-8 text-center">
              <p className="text-sm text-slate-400">
                No interview attempts yet.
              </p>

              <button
                type="button"
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("default")}
                onClick={() => navigate("/interviews")}
                className="mt-3 text-xs font-semibold text-sky-300 underline-offset-4 transition hover:text-sky-200 hover:underline"
              >
                Start your first interview →
              </button>
            </div>
          )}
        </section>

        {/* Quick Links */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {/* Mock Interview */}
          <button
            type="button"
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group flex items-center gap-4 rounded-3xl border border-white/15 bg-slate-900/60 p-5 text-left shadow-xl shadow-black/30 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-slate-900/80 hover:shadow-sky-500/15 active:scale-[0.98]"
            onClick={() => navigate("/interviews")}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-300 transition duration-300 group-hover:scale-110 group-hover:rotate-3">
              <FiPlay />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Mock Interview</p>
              <p className="mt-1 text-xs text-slate-400">
                Practice a real interview
              </p>
            </div>

            <FiArrowRight className="text-slate-500 transition duration-300 group-hover:translate-x-1 group-hover:text-sky-300" />
          </button>

          {/* Practice Questions */}
          <button
            type="button"
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group flex items-center gap-4 rounded-3xl border border-white/15 bg-slate-900/60 p-5 text-left shadow-xl shadow-black/30 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-slate-900/80 hover:shadow-blue-500/15 active:scale-[0.98]"
            onClick={() => navigate("/practice")}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/25 bg-blue-500/10 text-blue-300 transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <FiBookOpen />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-white">
                Practice Questions
              </p>
              <p className="mt-1 text-xs text-slate-400">Improve your skills</p>
            </div>

            <FiArrowRight className="text-slate-500 transition duration-300 group-hover:translate-x-1 group-hover:text-blue-300" />
          </button>

          {/* Performance */}
          <button
            type="button"
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group flex items-center gap-4 rounded-3xl border border-white/15 bg-slate-900/60 p-5 text-left shadow-xl shadow-black/30 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:bg-slate-900/80 hover:shadow-indigo-500/15 active:scale-[0.98]"
            onClick={() => navigate("/performance")}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300 transition duration-300 group-hover:scale-110 group-hover:rotate-3">
              <FiBarChart2 />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Performance</p>
              <p className="mt-1 text-xs text-slate-400">
                Analyze your progress
              </p>
            </div>

            <FiArrowRight className="text-slate-500 transition duration-300 group-hover:translate-x-1 group-hover:text-indigo-300" />
          </button>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;