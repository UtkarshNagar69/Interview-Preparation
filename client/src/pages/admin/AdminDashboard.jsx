import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiFolder,
  FiBriefcase,
  FiBarChart2,
  FiArrowRight,
  FiLogOut,
  FiCode,
  FiTerminal,
  FiLayers,
  FiAward,
  FiZap,
  FiShield,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../services/api";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    users: 0,
    categories: 0,
    interviews: 0,
  });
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

  const config = {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [users, categories, interviews] = await Promise.all([
          api.get("/users/all-users", config),
          api.get("/categories/all-categories", config),
          api.get("/interview/all-interviews?limit=20", config),
        ]);

        setData({
          users: users.data.users.length || 0,
          categories: categories.data.categories.length || 0,
          interviews: interviews.data.interviews.length || 0,
        });
      } catch (error) {
        toast.error(error.response?.data?.msg || "Unable to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const cards = [
    {
      title: "Total Users",
      subtitle: "Registered learners & admins",
      value: data.users,
      icon: FiUsers,
      path: "/admin/users",
    },
    {
      title: "Categories",
      subtitle: "Interview topic tracks",
      value: data.categories,
      icon: FiFolder,
      path: "/admin/categories",
    },
    {
      title: "Interviews",
      subtitle: "Active & recent sessions",
      value: data.interviews,
      icon: FiBriefcase,
      path: "/admin/interviews",
    },
    {
      title: "Reports",
      subtitle: "Platform analytics & logs",
      value: "View",
      icon: FiBarChart2,
      path: "/admin/reports",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const ringStyles =
    cursorVariant === "danger"
      ? "h-14 w-14 border-rose-400 bg-rose-500/20 shadow-lg shadow-rose-500/30"
      : cursorVariant === "card"
        ? "h-12 w-12 border-sky-300/80 bg-sky-400/15 shadow-lg shadow-sky-400/20"
        : "h-9 w-9 border-sky-300/50 bg-sky-400/5";

  const dotStyles =
    cursorVariant === "danger"
      ? "h-3 w-3 bg-rose-300 shadow-md shadow-rose-400"
      : cursorVariant === "card"
        ? "h-3 w-3 bg-white shadow-md shadow-sky-300"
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
        <FiTerminal className="absolute left-1/4 bottom-20 rotate-12 text-7xl text-blue-300/10" />
        <FiLayers className="absolute right-14 top-24 rotate-12 text-6xl text-sky-300/10" />
        <FiAward className="absolute right-1/4 bottom-16 -rotate-12 text-7xl text-blue-300/10" />
        <FiZap className="absolute left-1/2 top-16 -rotate-6 text-5xl text-white/5" />
        <FiShield className="absolute right-10 top-1/2 rotate-6 text-5xl text-white/5" />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header Glass Card */}
        <div className="relative mb-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:p-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              Administration
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Admin{" "}
              <span className="bg-linear-to-r from-sky-200 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
                Dashboard
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Manage your Interview Prep platform, users, and AI sessions.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            onMouseEnter={() => setCursorVariant("danger")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative flex items-center gap-2 overflow-hidden rounded-2xl border border-rose-400/25 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-300 backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200 hover:shadow-lg hover:shadow-rose-500/20 active:scale-[0.97]"
          >
            <FiLogOut className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            Logout
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/15 bg-slate-900/40 py-24 backdrop-blur-2xl">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
            <p className="mt-4 text-sm text-slate-400">
              Loading platform metrics...
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => navigate(card.path)}
                  onMouseEnter={() => setCursorVariant("card")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 text-left shadow-2xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1.5 hover:border-sky-400/45 hover:bg-slate-900/80 hover:shadow-sky-500/15 active:translate-y-0 active:scale-[0.98]"
                >
                  {/* Subtle Top Specular Edge */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/35 to-transparent opacity-60 transition group-hover:opacity-100" />

                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/25 bg-linear-to-br from-sky-400/20 via-blue-500/15 to-indigo-500/20 text-lg text-sky-300 shadow-inner transition duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:border-sky-300/50 group-hover:text-sky-200">
                      <Icon />
                    </div>

                    <FiArrowRight className="text-slate-500 transition duration-300 group-hover:translate-x-1 group-hover:text-sky-300" />
                  </div>

                  <p className="mt-7 text-3xl font-bold tracking-tight text-white transition group-hover:text-sky-100">
                    {card.value}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-300">
                    {card.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 transition group-hover:text-slate-400">
                    {card.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;