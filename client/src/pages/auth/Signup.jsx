import { Link, useNavigate } from "react-router-dom";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiArrowRight,
  FiCamera,
  FiEye,
  FiEyeOff,
  FiCpu,
  FiShield,
  FiTrendingUp,
  FiCode,
  FiTerminal,
  FiMic,
  FiAward,
  FiLayers,
  FiZap,
} from "react-icons/fi";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import api from "../../services/api";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    bio: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  const changeHandler = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const changeImageHandler = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Profile Image must be less than 2MB");
      return;
    }

    const allowedTypes = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, JPEG, PNG and WEBP images are allowed");
      return;
    }

    setProfileImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const data = new FormData();
      data.append("fullName", formData.fullName);
      data.append("email", formData.email);
      data.append("phone", formData.phone);
      data.append("password", formData.password);
      data.append("bio", formData.bio);

      if (profileImage) {
        data.append("profileImage", profileImage);
      }

      const response = await api.post("/users/signup", data);
      toast.success(response.data.msg || "Signup Successfull");

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        bio: "",
      });

      setProfileImage(null);
      setPreview(null);

      navigate("/login");
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.msg || "Signup Failed");
    } finally {
      setLoading(false);
    }
  };

  const ringStyles =
    cursorVariant === "button"
      ? "h-14 w-14 border-sky-300 bg-sky-400/20 shadow-lg shadow-sky-400/30"
      : cursorVariant === "card"
        ? "h-12 w-12 border-blue-300/70 bg-blue-400/10"
        : cursorVariant === "input"
          ? "h-10 w-10 border-sky-400/80 bg-transparent"
          : "h-9 w-9 border-sky-300/50 bg-sky-400/5";

  const dotStyles =
    cursorVariant === "button"
      ? "h-3 w-3 bg-white shadow-md shadow-sky-300"
      : cursorVariant === "input"
        ? "h-1.5 w-1.5 bg-sky-300"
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
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
      <div className="pointer-events-none absolute left-1/4 top-1/3 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl" />

      {/* Minimalistic Background Icons */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        <FiCode className="absolute left-10 top-24 -rotate-12 text-6xl text-sky-300/10" />
        <FiTerminal className="absolute left-1/4 bottom-20 rotate-12 text-7xl text-blue-300/10" />
        <FiMic className="absolute left-1/2 top-14 -rotate-6 text-5xl text-white/5" />
        <FiLayers className="absolute right-12 top-20 rotate-12 text-6xl text-sky-300/10" />
        <FiAward className="absolute right-1/4 bottom-16 -rotate-12 text-7xl text-blue-300/10" />
        <FiZap className="absolute right-10 top-1/2 rotate-6 text-5xl text-white/5" />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-2">
        {/* Left Section */}
        <div className="hidden flex-col justify-between p-12 lg:flex xl:p-16">
          {/* Brand */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group flex w-fit items-center gap-3.5"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-linear-to-br from-sky-400 via-blue-500 to-indigo-500 text-lg font-extrabold text-white shadow-lg shadow-blue-500/30 backdrop-blur-xl transition duration-300 group-hover:scale-105 group-hover:rotate-3 group-hover:shadow-sky-400/40">
              IP
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white transition group-hover:text-sky-200">
                Interview Prep
              </h2>
              <p className="text-xs text-slate-400">AI Interview Platform</p>
            </div>
          </div>

          {/* Hero Copy & Onboarding Glass Card */}
          <div className="my-auto max-w-lg py-10">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1.5 text-xs font-medium text-sky-200 backdrop-blur-xl">
              <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
              Start Your Journey
            </span>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
              Turn preparation
              <span className="mt-1.5 block bg-linear-to-r from-sky-200 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
                into confidence.
              </span>
            </h1>

            <p className="mt-5 text-base leading-7 text-slate-400">
              Build your interview skills with realistic mock interviews, AI
              feedback, and personalized performance insights.
            </p>

            {/* Interactive Prep Roadmap Glass Card */}
            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="group mt-8 rounded-3xl border border-white/15 bg-white/5 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-white/10 hover:shadow-sky-500/15"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Your Prep Roadmap
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white transition group-hover:text-sky-100">
                    Personalized AI Interview Track
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 text-xs font-semibold text-sky-200 transition group-hover:scale-105 group-hover:border-sky-300/50">
                  Free Setup
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-300">
                    <span>Technical &amp; Coding Rounds</span>
                    <span className="font-medium text-sky-300">Included</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-full rounded-full bg-linear-to-r from-sky-400 to-blue-400 transition-all duration-500 group-hover:brightness-125" />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-300">
                    <span>HR &amp; Behavioral Coaching</span>
                    <span className="font-medium text-indigo-300">Included</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-11/12 rounded-full bg-linear-to-r from-blue-400 to-indigo-400 transition-all duration-500 group-hover:brightness-125" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Glass Feature Pills */}
          <div className="grid max-w-lg grid-cols-3 gap-3">
            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="group rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-white/10 hover:shadow-lg hover:shadow-sky-500/10"
            >
              <FiCpu className="mb-2 text-lg text-sky-300 transition duration-300 group-hover:scale-110 group-hover:rotate-6" />
              <p className="text-sm font-semibold text-white">Practice</p>
              <p className="mt-0.5 text-xs text-slate-400">AI mock rooms</p>
            </div>
            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="group rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-white/10 hover:shadow-lg hover:shadow-blue-500/10"
            >
              <FiShield className="mb-2 text-lg text-blue-300 transition duration-300 group-hover:scale-110 group-hover:-rotate-6" />
              <p className="text-sm font-semibold text-white">Improve</p>
              <p className="mt-0.5 text-xs text-slate-400">Instant feedback</p>
            </div>
            <div
              onMouseEnter={() => setCursorVariant("card")}
              onMouseLeave={() => setCursorVariant("default")}
              className="group rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:bg-white/10 hover:shadow-lg hover:shadow-indigo-500/10"
            >
              <FiTrendingUp className="mb-2 text-lg text-indigo-300 transition duration-300 group-hover:scale-110 group-hover:translate-x-0.5" />
              <p className="text-sm font-semibold text-white">Succeed</p>
              <p className="mt-0.5 text-xs text-slate-400">Track progress</p>
            </div>
          </div>
        </div>

        {/* Right Section - Frosted Navy Glass Card */}
        <div className="flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-7 shadow-2xl shadow-black/60 backdrop-blur-2xl transition duration-300 hover:border-white/25 sm:p-9">
            {/* Subtle Top Glass Specular Highlight */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

            {/* Mobile Logo */}
            <div className="mb-7 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-linear-to-br from-sky-400 via-blue-500 to-indigo-500 font-extrabold text-white">
                IP
              </div>
              <div>
                <h2 className="font-bold text-white">Interview Prep</h2>
                <p className="text-xs text-slate-400">AI Interview Platform</p>
              </div>
            </div>

            <div className="mb-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Get started
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Create your account
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Create your profile and start preparing for your next interview.
              </p>
            </div>

            <form className="space-y-4" onSubmit={submitHandler}>
              {/* Profile Image */}
              <div className="flex items-center gap-4">
                <label
                  htmlFor="profileImage"
                  onMouseEnter={() => setCursorVariant("card")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="group flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/25 bg-slate-950/60 text-slate-400 backdrop-blur-md transition duration-300 hover:scale-105 hover:border-sky-400/70 hover:bg-sky-400/10 hover:text-sky-300"
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FiCamera
                      size={22}
                      className="transition duration-300 group-hover:scale-110"
                    />
                  )}
                </label>

                <div>
                  <input
                    id="profileImage"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={changeImageHandler}
                    className="hidden"
                  />

                  <label
                    htmlFor="profileImage"
                    onMouseEnter={() => setCursorVariant("button")}
                    onMouseLeave={() => setCursorVariant("default")}
                    className="inline-block cursor-pointer text-sm font-semibold text-sky-300 underline-offset-4 transition hover:text-sky-200 hover:underline"
                  >
                    Upload profile photo
                  </label>

                  <p className="mt-1 text-xs text-slate-500">
                    JPG, PNG, WEBP up to 2MB
                  </p>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Full name
                </label>

                <div
                  onMouseEnter={() => setCursorVariant("input")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="group relative"
                >
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition duration-200 group-hover:text-slate-300 group-focus-within:scale-110 group-focus-within:text-sky-300" />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    name="fullName"
                    onChange={changeHandler}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/60 py-3.5 pl-11 pr-4 text-sm text-white outline-none backdrop-blur-md transition duration-200 placeholder:text-slate-600 hover:border-white/30 focus:border-sky-400/70 focus:bg-slate-950/85 focus:shadow-lg focus:shadow-sky-500/10 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Email address
                </label>

                <div
                  onMouseEnter={() => setCursorVariant("input")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="group relative"
                >
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition duration-200 group-hover:text-slate-300 group-focus-within:scale-110 group-focus-within:text-sky-300" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    name="email"
                    onChange={changeHandler}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/60 py-3.5 pl-11 pr-4 text-sm text-white outline-none backdrop-blur-md transition duration-200 placeholder:text-slate-600 hover:border-white/30 focus:border-sky-400/70 focus:bg-slate-950/85 focus:shadow-lg focus:shadow-sky-500/10 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Phone number
                </label>

                <div
                  onMouseEnter={() => setCursorVariant("input")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="group relative"
                >
                  <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition duration-200 group-hover:text-slate-300 group-focus-within:scale-110 group-focus-within:text-sky-300" />
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    name="phone"
                    onChange={changeHandler}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/60 py-3.5 pl-11 pr-4 text-sm text-white outline-none backdrop-blur-md transition duration-200 placeholder:text-slate-600 hover:border-white/30 focus:border-sky-400/70 focus:bg-slate-950/85 focus:shadow-lg focus:shadow-sky-500/10 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Password
                </label>

                <div
                  onMouseEnter={() => setCursorVariant("input")}
                  onMouseLeave={() => setCursorVariant("default")}
                  className="group relative"
                >
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition duration-200 group-hover:text-slate-300 group-focus-within:scale-110 group-focus-within:text-sky-300" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={formData.password}
                    name="password"
                    onChange={changeHandler}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/60 py-3.5 pl-11 pr-11 text-sm text-white outline-none backdrop-blur-md transition duration-200 placeholder:text-slate-600 hover:border-white/30 focus:border-sky-400/70 focus:bg-slate-950/85 focus:shadow-lg focus:shadow-sky-500/10 focus:ring-4 focus:ring-sky-400/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    onMouseEnter={() => setCursorVariant("button")}
                    onMouseLeave={() => setCursorVariant("default")}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:scale-110 hover:text-sky-300 active:scale-95"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Short bio
                  <span className="ml-2 text-xs text-slate-500">Optional</span>
                </label>

                <div
                  onMouseEnter={() => setCursorVariant("input")}
                  onMouseLeave={() => setCursorVariant("default")}
                >
                  <textarea
                    rows={3}
                    placeholder="Tell us a little about yourself..."
                    value={formData.bio}
                    name="bio"
                    onChange={changeHandler}
                    className="w-full resize-none rounded-2xl border border-white/15 bg-slate-950/60 px-4 py-3.5 text-sm text-white outline-none backdrop-blur-md transition duration-200 placeholder:text-slate-600 hover:border-white/30 focus:border-sky-400/70 focus:bg-slate-950/85 focus:shadow-lg focus:shadow-sky-500/10 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Create Account Button with Shimmer & Hover Effects */}
              <button
                type="submit"
                disabled={loading}
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("default")}
                className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-500 via-blue-500 to-indigo-500 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:translate-y-0 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {/* Sweeping Light Shimmer */}
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                <span className="relative z-10">
                  {loading ? "Creating Account..." : "Create Account"}
                </span>
                {!loading && (
                  <FiArrowRight className="relative z-10 transition-transform duration-300 group-hover:translate-x-1.5" />
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/15" />
              <span className="text-xs text-slate-500">OR</span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            <p className="text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("default")}
                className="inline-block font-semibold text-sky-300 underline-offset-4 transition hover:scale-105 hover:text-sky-200 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;