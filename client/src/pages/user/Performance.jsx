import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiAward,
  FiCode,
  FiLayers,
  FiMic,
  FiTarget,
  FiTerminal,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../services/api";

const Performance = () => {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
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

  const token = localStorage.getItem("token");
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  // Fetch
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get(
          "/attempts/analytics/my-analytics",
          config,
        );
        console.log(response);

        setAnalytics(response.data.analytics);
      } catch (error) {
        if (error.response.status !== 404) {
          toast.error(error.response.data.msg || "Unable to load performance");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const ringStyles =
    cursorVariant === "button"
      ? "h-14 w-14 border-sky-300 bg-sky-400/20 shadow-lg shadow-sky-400/30"
      : cursorVariant === "card"
        ? "h-12 w-12 border-blue-300/70 bg-blue-400/10"
        : cursorVariant === "input"
          ? "h-10 w-10 border-sky-400/80 bg-sky-400/10"
          : cursorVariant === "danger"
            ? "h-12 w-12 border-red-400/80 bg-red-500/15 shadow-lg shadow-red-500/25"
            : "h-9 w-9 border-sky-300/50 bg-sky-400/5";

  const dotStyles =
    cursorVariant === "button"
      ? "h-3 w-3 bg-white shadow-md shadow-sky-300"
      : cursorVariant === "danger"
        ? "h-2.5 w-2.5 bg-red-400 shadow-sm shadow-red-400"
        : "h-2.5 w-2.5 bg-sky-300 shadow-sm shadow-sky-400";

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
        <FiZap className="absolute right-10 top-1/2 rotate-6 text-5xl text-white/5" />
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          onMouseEnter={() => setCursorVariant("button")}
          onMouseLeave={() => setCursorVariant("default")}
          className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur-md transition duration-200 hover:border-sky-400/40 hover:bg-white/10 hover:text-white"
        >
          <FiArrowLeft className="transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Dashboard</span>
        </button>

        {/* Header Banner */}
        <section className="relative mb-8 mt-6 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
            Your Progress
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Interview{" "}
            <span className="bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
              Performance
            </span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Track your interview preparation and progress.
          </p>
        </section>

        {loading ? (
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 py-20 shadow-2xl shadow-black/50 backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
            <p className="mt-4 text-sm text-slate-400">
              Loading your analytics...
            </p>
          </div>
        ) : !analytics ? (
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 py-16 text-center shadow-2xl shadow-black/50 backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
            <p className="text-sm text-slate-400">
              Complete an interview to see your performance.
            </p>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div
                onMouseEnter={() => setCursorVariant("card")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-300 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <FiTarget className="text-xl" />
                </div>

                <p className="mt-5 text-3xl font-bold text-white">
                  {analytics.totalAttempts}
                </p>

                <p className="mt-1 text-xs text-slate-400">Total Attempts</p>
              </div>

              <div
                onMouseEnter={() => setCursorVariant("card")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <FiAward className="text-xl" />
                </div>

                <p className="mt-5 text-3xl font-bold text-white">
                  {analytics.completedAttempts}
                </p>

                <p className="mt-1 text-xs text-slate-400">Completed</p>
              </div>

              <div
                onMouseEnter={() => setCursorVariant("card")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-400/25 bg-blue-500/10 text-blue-300 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <FiTrendingUp className="text-xl" />
                </div>

                <p className="mt-5 text-3xl font-bold text-white">
                  {analytics.averageScore}%
                </p>

                <p className="mt-1 text-xs text-slate-400">Average Score</p>
              </div>

              <div
                onMouseEnter={() => setCursorVariant("card")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <FiZap className="text-xl" />
                </div>

                <p className="mt-5 text-3xl font-bold text-white">
                  {analytics.pendingAttempts}
                </p>

                <p className="mt-1 text-xs text-slate-400">Pending</p>
              </div>
            </div>

            {/* Progress */}
            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="relative mt-6 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:border-sky-400/40 sm:p-8"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Interview Progress
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Completed vs pending interviews
                  </p>
                </div>

                <span className="bg-linear-to-r from-sky-300 via-blue-400 to-indigo-400 bg-clip-text text-xl font-bold text-transparent">
                  {analytics.totalAttempts
                    ? Math.round(
                        (analytics.completedAttempts /
                          analytics.totalAttempts) *
                          100,
                      )
                    : 0}
                  %
                </span>
              </div>

              <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-800/80">
                <div
                  className="h-3 rounded-full bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 transition-all duration-500"
                  style={{
                    width: `${
                      analytics.totalAttempts
                        ? (analytics.completedAttempts /
                            analytics.totalAttempts) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="mt-5 flex justify-between text-xs text-slate-400">
                <span>Completed: {analytics.completedAttempts}</span>

                <span>Pending: {analytics.pendingAttempts}</span>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Performance;
