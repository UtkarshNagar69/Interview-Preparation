import { useEffect, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiCode,
  FiLayers,
  FiMic,
  FiTerminal,
  FiZap,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

const Practice = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    category: "",
    difficulty: "medium",
    count: 5,
  });
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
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

  const config = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await api.get("/categories/all-categories", config);
        setCategories(res.data.categories || []);
      } catch (error) {
        toast.error(error.response?.data?.msg || "Unable to load categories");
      }
    };

    loadCategories();
  }, []);

  const startPractice = async (e) => {
    e.preventDefault();

    if (!form.category) {
      return toast.error("Select a category");
    }

    try {
      setLoading(true);

      const res = await api.post(
        "/ai/generate-questions",
        {
          category: form.category,
          difficulty: form.difficulty,
          noOfQuestions: Number(form.count),
        },
        config,
      );

      setQuestions(res.data.questions || []);
      setAnswers({});
      setCurrent(0);
      setResult(null);
    } catch (error) {
      toast.error(error.response?.data?.msg || "Unable to generate questions");
    } finally {
      setLoading(false);
    }
  };

  const checkAnswer = async () => {
    const question = questions[current];
    const answer = answers[current];

    if (!answer?.trim()) {
      return toast.error("Write your answer first");
    }

    try {
      setLoading(true);

      const res = await api.post(
        "/ai/answer-feedback",
        {
          question: question.question,
          answer,
        },
        config,
      );

      setResult(res.data);
    } catch (error) {
      toast.error(error.response?.data?.msg || "Unable to evaluate answer");
    } finally {
      setLoading(false);
    }
  };

  const nextQuestion = () => {
    if (current < questions.length - 1) {
      setCurrent((prev) => prev + 1);
      setResult(null);
    }
  };

  const resetPractice = () => {
    setQuestions([]);
    setAnswers({});
    setCurrent(0);
    setResult(null);
  };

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

      <main className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          onMouseEnter={() => setCursorVariant("button")}
          onMouseLeave={() => setCursorVariant("default")}
          className="group mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur-md transition duration-200 hover:border-sky-400/40 hover:bg-white/10 hover:text-white"
        >
          <FiArrowLeft className="transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Dashboard</span>
        </button>

        {!questions.length ? (
          <>
            {/* Header Banner */}
            <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

              <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                Practice
              </span>

              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Quick Interview{" "}
                <span className="bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                  Practice
                </span>
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Practice questions and improve your interview skills.
              </p>
            </section>

            <form
              onSubmit={startPractice}
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:border-sky-400/40 sm:p-8"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Category
                  </label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3.5 text-sm text-white outline-none transition focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  >
                    <option value="">Select Category</option>

                    {categories.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.categoryName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Difficulty
                  </label>

                  <select
                    value={form.difficulty}
                    onChange={(e) =>
                      setForm({ ...form, difficulty: e.target.value })
                    }
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3.5 text-sm text-white outline-none transition focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Questions
                  </label>

                  <select
                    value={form.count}
                    onChange={(e) =>
                      setForm({ ...form, count: e.target.value })
                    }
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3.5 text-sm text-white outline-none transition focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  >
                    <option value="5">5 Questions</option>
                    <option value="10">10 Questions</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("card")}
                className="group relative mt-6 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">
                  {loading ? "Generating..." : "Start Practice"}
                </span>
                {!loading && (
                  <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5" />
                )}
              </button>
            </form>
          </>
        ) : (
          <>
            <section className="relative mb-6 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

              <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
                Question {current + 1} / {questions.length}
              </span>

              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Practice{" "}
                <span className="bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                  Session
                </span>
              </h1>
            </section>

            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:border-sky-400/40 sm:p-8"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

              <h2 className="text-lg font-semibold leading-7 text-white sm:text-xl">
                {questions[current]?.question}
              </h2>

              <textarea
                value={answers[current] || ""}
                onChange={(e) =>
                  setAnswers({
                    ...answers,
                    [current]: e.target.value,
                  })
                }
                onMouseEnter={() => setCursorVariant("input")}
                onMouseLeave={() => setCursorVariant("card")}
                rows="7"
                placeholder="Write your answer..."
                className="mt-6 w-full resize-none rounded-2xl border border-white/15 bg-slate-950/80 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
              />

              {result?.feedback && (
                <div className="relative mt-5 overflow-hidden rounded-2xl border border-sky-400/30 bg-sky-500/10 p-5 backdrop-blur-xl">
                  <div className="flex items-center gap-2 text-sky-300">
                    <FiCheckCircle />
                    <span className="font-semibold">AI Feedback</span>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    <b className="text-white">Ideal Answer:</b>{" "}
                    {result.feedback.idealAnswer}
                  </p>

                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    <b className="text-white">Improvement:</b>{" "}
                    {result.feedback.improvementSuggestions}
                  </p>
                </div>
              )}

              <div className="mt-6 flex justify-between gap-3">
                <button
                  type="button"
                  onClick={resetPractice}
                  onMouseEnter={() => setCursorVariant("button")}
                  onMouseLeave={() => setCursorVariant("card")}
                  className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-slate-300 transition duration-200 hover:border-sky-400/40 hover:bg-white/10 hover:text-white active:scale-[0.97]"
                >
                  Exit
                </button>

                {!result ? (
                  <button
                    type="button"
                    onClick={checkAnswer}
                    disabled={loading}
                    onMouseEnter={() => setCursorVariant("button")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative z-10">
                      {loading ? "Checking..." : "Check Answer"}
                    </span>
                    {!loading && (
                      <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5" />
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    onMouseEnter={() => setCursorVariant("button")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:scale-[0.97]"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative z-10">
                      {current === questions.length - 1
                        ? "Finish"
                        : "Next Question"}
                    </span>
                    <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Practice;
