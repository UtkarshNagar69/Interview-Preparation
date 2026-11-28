import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiAward,
  FiBriefcase,
  FiClock,
  FiCode,
  FiLayers,
  FiMic,
  FiSearch,
  FiTarget,
  FiTerminal,
  FiZap,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../services/api";

const Interviews = () => {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState("");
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
    const fetchData = async () => {
      try {
        const [interviewRes, categoryRes] = await Promise.all([
          api.get("/interview/all-interviews?limit=20", config),
          api.get("/categories/all-categories", config),
        ]);

        setInterviews(interviewRes.data.interviews || []);
        setCategories(categoryRes.data.categories || []);
      } catch (error) {
        toast.error(error.response.data.msg || "Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Start
  const startInterview = async (id) => {
    try {
      setStarting(id);

      const response = await api.post(
        `/attempts/start-interview/${id}`,
        {},
        config,
      );

      toast.success(response.data.msg || "Interview Started");

      navigate(`/interview/${response.data.attempt._id}`);
    } catch (error) {
      toast.error(error.response.data.msg || "Unable to start interview");
    } finally {
      setStarting("");
    }
  };

  const filtered = interviews.filter((item) => {
    const titleMatch = item.title.toLowerCase().includes(search.toLowerCase());

    const categoryMatch = !category || item.categoryId._id === category;

    const difficultyMatch = !difficulty || item.difficulty === difficulty;

    return titleMatch && categoryMatch && difficultyMatch;
  });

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

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          type="button"
          className="group mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur-md transition duration-200 hover:border-sky-400/40 hover:bg-white/10 hover:text-white"
          onClick={() => navigate("/dashboard")}
          onMouseEnter={() => setCursorVariant("button")}
          onMouseLeave={() => setCursorVariant("default")}
        >
          <FiArrowLeft className="transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back to Dashboard</span>
        </button>

        {/* Header Banner */}
        <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
            Interview Practice
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Choose your{" "}
            <span className="bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
              interview
            </span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Select an interview and start your AI-powered practice.
          </p>
        </section>

        {/* Filters */}
        <div className="relative mb-7 flex flex-col gap-3 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-4 shadow-2xl shadow-black/50 backdrop-blur-2xl lg:flex-row">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <div className="group relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-sky-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onMouseEnter={() => setCursorVariant("input")}
              onMouseLeave={() => setCursorVariant("default")}
              placeholder="Search interviews..."
              className="w-full rounded-2xl border border-white/15 bg-slate-950/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            onMouseEnter={() => setCursorVariant("input")}
            onMouseLeave={() => setCursorVariant("default")}
            className="rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.categoryName}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            onMouseEnter={() => setCursorVariant("input")}
            onMouseLeave={() => setCursorVariant("default")}
            className="rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
          >
            <option value="">All Levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 py-20 shadow-2xl shadow-black/50 backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
            <p className="mt-4 text-sm text-slate-400">
              Loading interviews...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 py-16 text-center shadow-2xl shadow-black/50 backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
            <FiTarget className="mx-auto text-3xl text-sky-400/60" />
            <p className="mt-3 text-sm text-slate-400">No interviews found.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <div
                key={item._id}
                onMouseEnter={() => setCursorVariant("card")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/10 text-sky-300 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                      <FiBriefcase size={20} />
                    </div>

                    <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[11px] font-medium capitalize text-sky-200">
                      {item.difficulty}
                    </span>
                  </div>

                  <h2 className="mt-5 text-lg font-semibold text-white transition-colors group-hover:text-sky-200">
                    {item.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div>
                  <div className="mt-5 flex items-center gap-4 border-t border-white/10 pt-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <FiClock className="text-sky-400" />
                      {item.duration} min
                    </span>

                    <span className="flex items-center gap-1.5">
                      <FiCode className="text-blue-400" />
                      {item.categoryId?.categoryName || "General"}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={starting === item._id}
                    onClick={() => startInterview(item._id)}
                    onMouseEnter={() => setCursorVariant("button")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="group/btn relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                    <span className="relative z-10">
                      {starting === item._id
                        ? "Starting..."
                        : "Start Interview"}
                    </span>

                    {starting !== item._id && (
                      <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover/btn:translate-x-1.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Interviews;
