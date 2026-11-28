import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiAward,
  FiCheck,
  FiClock,
  FiCode,
  FiLayers,
  FiMic,
  FiTerminal,
  FiZap,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../services/api";

const Interview = () => {
  const { id } = useParams();

  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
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

  // Load attempt
  useEffect(() => {
    const loadInterview = async () => {
      try {
        const response = await api.get(`/attempts/${id}`, config);

        let data = response.data.attempt;
        setAttempt(data);

        if (data.questions.length) {
          setQuestions(data.questions);
          setAnswer(data.questions[0].answer || "");
          setLoading(false);
          return;
        }

        const categoryId =
          data.interviewId.categoryId?._id || data.interviewId.categoryId;

        const generated = await api.post(
          "/ai/generate-questions",
          {
            category: categoryId,
            difficulty: data.interviewId.difficulty || "medium",
            noOfQuestions: 5,
          },
          config,
        );

        const questionList = generated.data.questions || [];

        const saved = await api.post(
          `/attempts/${id}/questions`,
          { questions: questionList },
          config,
        );

        const savedQuestions = saved.data.attempt.questions || [];

        setQuestions(savedQuestions);
        setAttempt(saved.data.attempt);
        setAnswer(savedQuestions[0].answer || "");
      } catch (error) {
        toast.error(error.response.data.msg || "Unable to load interview");
        navigate("/interviews");
      } finally {
        setLoading(false);
      }
    };

    loadInterview();
  }, [id]);

  // Save answer
  const saveAnswer = async () => {
    if (!answer.trim()) {
      toast.error("Please write your answer");
      return false;
    }

    try {
      setSaving(true);

      await api.put(
        `/attempts/${id}/question/${questions[current]._id}/answer`,
        { answer },
        config,
      );

      const updated = [...questions];
      updated[current].answer = answer;
      setQuestions(updated);

      return true;
    } catch (error) {
      toast.error(error.response.data.msg || "Unable to save answer");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const nextQuestion = async () => {
    const saved = await saveAnswer();

    if (!saved) return;

    if (current < questions.length - 1) {
      const next = current + 1;
      setCurrent(next);
      setAnswer(questions[next].answer || "");
    }
  };

  const previousQuestion = () => {
    if (current === 0) return;

    const previous = current - 1;
    setCurrent(previous);
    setAnswer(questions[previous].answer || "");
  };

  // Complete
  const completeInterview = async () => {
    const saved = await saveAnswer();

    if (!saved) return;

    try {
      setCompleting(true);

      const response = await api.post(`/attempts/${id}/complete`, {}, config);

      toast.success(response.data.msg || "Interview Completed");

      navigate(`/result/${id}`);
    } catch (error) {
      toast.error(error.response.data.msg || "Unable to complete interview");
    } finally {
      setCompleting(false);
    }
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

  if (loading) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="relative z-10 flex flex-col items-center overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 px-10 py-8 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
          <p className="mt-4 text-sm text-slate-400">
            Preparing your interview session...
          </p>
        </div>
      </div>
    );
  }

  if (!questions.length) return null;

  const question = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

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
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/interviews")}
            onMouseEnter={() => setCursorVariant("button")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 backdrop-blur-md transition duration-200 hover:border-sky-400/40 hover:bg-white/10 hover:text-white"
          >
            <FiArrowLeft className="transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Exit</span>
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/60 px-4 py-2 text-sm text-slate-300 backdrop-blur-xl">
            <FiClock className="text-sky-400" />
            <span>{attempt.interviewId.duration || 30} min</span>
          </div>
        </div>

        {/* Progress */}
        <div className="relative mb-8 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-5 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-400">
            <span>
              Question{" "}
              <span className="text-sky-300">{current + 1}</span> of{" "}
              {questions.length}
            </span>

            <span className="bg-linear-to-r from-sky-300 via-blue-400 to-indigo-400 bg-clip-text font-semibold text-transparent">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-800/80">
            <div
              className="h-full rounded-full bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div
          onMouseEnter={() => setCursorVariant("card")}
          onMouseLeave={() => setCursorVariant("default")}
          className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:border-sky-400/40 sm:p-8"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium capitalize text-sky-200">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
            {question.type || "technical"}
          </span>

          <h1 className="mt-6 text-xl font-bold leading-8 text-white sm:text-2xl">
            {question.question}
          </h1>

          <textarea
            rows="9"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onMouseEnter={() => setCursorVariant("input")}
            onMouseLeave={() => setCursorVariant("card")}
            placeholder="Write your answer here..."
            className="mt-8 w-full resize-none rounded-2xl border border-white/15 bg-slate-950/80 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
          />

          <div className="mt-6 flex justify-between gap-3">
            <button
              type="button"
              onClick={previousQuestion}
              disabled={current === 0 || saving}
              onMouseEnter={() => setCursorVariant("button")}
              onMouseLeave={() => setCursorVariant("card")}
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-slate-300 transition duration-200 hover:border-sky-400/40 hover:bg-white/10 hover:text-white active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
            >
              Previous
            </button>

            {current === questions.length - 1 ? (
              <button
                type="button"
                onClick={completeInterview}
                disabled={saving || completing}
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("card")}
                className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-emerald-400 via-teal-500 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-500/40 hover:brightness-110 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">
                  {completing ? "Checking..." : "Finish"}
                </span>
                <FiCheck className="relative z-10 transition-transform duration-300 group-hover:scale-110" />
              </button>
            ) : (
              <button
                type="button"
                onClick={nextQuestion}
                disabled={saving}
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("card")}
                className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">
                  {saving ? "Saving..." : "Next"}
                </span>
                <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Interview;
