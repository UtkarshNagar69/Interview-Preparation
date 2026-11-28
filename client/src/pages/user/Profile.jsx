import {
  FiArrowLeft,
  FiAward,
  FiCamera,
  FiCode,
  FiEye,
  FiEyeOff,
  FiLayers,
  FiLock,
  FiMail,
  FiMic,
  FiPhone,
  FiSave,
  FiTerminal,
  FiTrash2,
  FiUser,
  FiZap,
} from "react-icons/fi";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

const Profile = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    bio: "",
    password: "",
  });

  const [profileImage, setProfileImage] = useState("");

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  // Get profile
  const getProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const config = {
        headers: {
          authorization: `Bearer ${token}`,
        },
      };

      const response = await api.get("/users/profile", config);

      const user = response.data.user;

      setForm({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        bio: user.bio || "",
        password: "",
      });

      setProfileImage(user.profileImage || "");
    } catch (error) {
      toast.error(error.response.data.msg || "Unable to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  const changeHandler = (e) => {
    let { name, value } = e.target;

    setForm((prev) => ({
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

    let allowedTypes = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, JPEG, PNG and WEBP images are allowed");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Update Profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const token = localStorage.getItem("token");
      const data = new FormData();

      const config = {
        headers: {
          authorization: `Bearer ${token}`,
        },
      };

      data.append("fullName", form.fullName);
      data.append("email", form.email);
      data.append("phone", form.phone);
      data.append("bio", form.bio);

      if (form.password) {
        data.append("password", form.password);
      }

      if (image) {
        data.append("profileImage", image);
      }

      const response = await api.put("/users/update", data, config);

      toast.success(response.data.msg || "Profile updated");

      setForm({ ...form, password: "" });
      setImage(null);
      setPreview(null);

      getProfile();
    } catch (error) {
      toast.error(error.response.data.msg || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  // Delete Profile
  const deleteHandler = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your account?",
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: {
          authorization: `Bearer ${token}`,
        },
      };

      const response = await api.delete("/users/delete", config);

      toast.success(response.data.msg || "Account deleted");
      console.log(response.data);

      localStorage.removeItem("token");
      navigate("/login");
    } catch (error) {
      toast.error(error.response.data.msg || "Delete failed");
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
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  const imageUrl = profileImage
    ? `${import.meta.env.VITE_BASE_URL}/uploads/${profileImage}`
    : "";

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

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header */}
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
            Account Settings
          </span>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            My{" "}
            <span className="bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
              Profile
            </span>
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your personal information.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Card */}
          <div
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-sky-400/40"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-sky-400/30 bg-linear-to-br from-sky-400 via-blue-500 to-indigo-500 text-4xl font-bold shadow-lg shadow-sky-500/25">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    form.fullName.charAt(0).toUpperCase() || "U"
                  )}
                </div>

                <label
                  onMouseEnter={() => setCursorVariant("button")}
                  onMouseLeave={() => setCursorVariant("card")}
                  className="absolute bottom-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 border-slate-900 bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/30 transition duration-200 hover:scale-110"
                >
                  <FiCamera size={17} />

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={changeImageHandler}
                  />
                </label>
              </div>

              <h2 className="mt-5 text-xl font-bold text-white">
                {form.fullName}
              </h2>

              <p className="mt-1 text-sm text-slate-400">{form.email}</p>
            </div>
          </div>

          {/* Form */}
          <form
            onMouseEnter={() => setCursorVariant("card")}
            onMouseLeave={() => setCursorVariant("default")}
            className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:border-sky-400/40 lg:col-span-2 sm:p-8"
            onSubmit={handleUpdate}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-sky-300/40 to-transparent" />

            <h2 className="mb-6 text-lg font-semibold text-white">
              Personal Information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Full Name
                </label>

                <div className="group relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-sky-400" />

                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={changeHandler}
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    placeholder="Enter your full name"
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email
                </label>

                <div className="group relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-sky-400" />

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={changeHandler}
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    placeholder="Enter your email"
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Phone
                </label>

                <div className="group relative">
                  <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-sky-400" />

                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={changeHandler}
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    placeholder="Enter your phone"
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  New Password
                </label>

                <div className="group relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-sky-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={changeHandler}
                    onMouseEnter={() => setCursorVariant("input")}
                    onMouseLeave={() => setCursorVariant("card")}
                    placeholder="Leave blank to keep current"
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/80 py-3.5 pl-11 pr-11 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    onMouseEnter={() => setCursorVariant("button")}
                    onMouseLeave={() => setCursorVariant("card")}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-sky-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Bio
              </label>

              <textarea
                name="bio"
                rows="4"
                value={form.bio}
                onChange={changeHandler}
                onMouseEnter={() => setCursorVariant("input")}
                onMouseLeave={() => setCursorVariant("card")}
                placeholder="Tell us about yourself..."
                className="w-full resize-none rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/15"
              />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                onMouseEnter={() => setCursorVariant("button")}
                onMouseLeave={() => setCursorVariant("card")}
                className="group relative flex items-center gap-2 overflow-hidden rounded-2xl bg-linear-to-r from-sky-400 via-blue-500 to-indigo-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/40 hover:brightness-110 active:scale-[0.97]"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <FiSave size={16} className="relative z-10" />
                <span className="relative z-10">
                  {saving ? "Saving" : "Save Changes"}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Delete */}
        <div
          onMouseEnter={() => setCursorVariant("danger")}
          onMouseLeave={() => setCursorVariant("default")}
          className="relative mt-6 flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-red-500/25 bg-red-500/5 p-6 shadow-2xl shadow-black/50 backdrop-blur-2xl transition duration-300 hover:border-red-400/40 sm:flex-row sm:items-center"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-red-400/40 to-transparent" />

          <div>
            <h2 className="font-semibold text-red-400">Delete Account</h2>

            <p className="mt-1 text-sm text-slate-400">
              Permanently delete your account and data.
            </p>
          </div>

          <button
            onClick={deleteHandler}
            type="button"
            onMouseEnter={() => setCursorVariant("danger")}
            onMouseLeave={() => setCursorVariant("default")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-300 transition duration-200 hover:-translate-y-0.5 hover:border-red-400/60 hover:bg-red-500/20 hover:text-white active:scale-[0.97]"
          >
            <FiTrash2 />
            Delete Account
          </button>
        </div>
      </main>
    </div>
  );
};

export default Profile;
