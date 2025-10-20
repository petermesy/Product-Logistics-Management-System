import React, { useState } from "react";
import { authApi } from "@/services/api";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError(null);
  try {
    const res = await authApi.login(form);
    localStorage.setItem("authToken", "true");
    localStorage.setItem("userRole", res.data.user.role); // Store the role
    localStorage.setItem("userId", res.data.user.user_id); // Store user id if needed
    localStorage.setItem("username", res.data.user.username);
    navigate("/");
  } catch (err: any) {
    setError(err?.response?.data?.message || "Login failed");
  }
  setLoading(false);
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-emerald-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold mb-4">Login</h2>
        <input
          name="username"
          value={form.username}
          onChange={handleChange}
          placeholder="Username"
          required
          className="border px-2 py-1 rounded w-full"
        />
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Password"
          required
          className="border px-2 py-1 rounded w-full"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
        {error && <div className="text-red-600">{error}</div>}
        <div className="text-sm mt-2">
          Don't have an account? <a href="/signup" className="text-blue-600 underline">Sign Up</a>
        </div>
      </form>
    </div>
  );
};

export default Login;