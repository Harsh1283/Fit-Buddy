import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Dumbbell, Sun, ArrowRight, Eye, EyeOff } from "lucide-react";
import { loginUser } from "../../redux/slices/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(loginUser(formData));

    if (loginUser.fulfilled.match(result)) {
      navigate("/dashboard");
    // alert("login fullfilled")
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5] relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="gym-pattern" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
              <g transform="translate(30, 30)">
                <rect x="15" y="18" width="30" height="4" fill="#FFD93D" />
                <circle cx="12" cy="20" r="8" fill="#FFD93D" />
                <circle cx="48" cy="20" r="8" fill="#FFD93D" />
              </g>
              <g transform="translate(120, 80)">
                <rect x="8" y="0" width="4" height="6" fill="#FF6B35" />
                <rect x="5" y="6" width="10" height="24" rx="3" fill="#FF6B35" />
              </g>
              <g transform="translate(80, 150)">
                <ellipse cx="15" cy="10" rx="18" ry="8" fill="#6BCB77" />
                <path d="M 5 10 Q 10 5 25 8" stroke="#6BCB77" strokeWidth="3" fill="none" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gym-pattern)" />
        </svg>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="relative">
                <Sun className="w-10 h-10 text-[#FFD93D]" />
                <Dumbbell className="w-6 h-6 text-[#FF6B35] absolute top-2 left-2" />
              </div>
              <h1 className="text-4xl font-bold text-[#1E1E1E]">FitBuddy</h1>
            </div>
            <p className="text-[#FF6B35] font-semibold tracking-wide">Rise. Train. Conquer.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="text-center pt-8 pb-6">
              <h2 className="text-3xl font-bold text-[#1E1E1E]">Welcome Back!</h2>
              <p className="text-gray-600 mt-2">Sign in to continue your fitness journey</p>
            </div>

            <div className="px-8 pb-8">
              {error && (
                <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-semibold text-[#1E1E1E]">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-semibold text-[#1E1E1E]">
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 pr-12 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="remember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-[#FFD93D] focus:ring-[#FFD93D]"
                  />
                  <label htmlFor="remember" className="text-sm text-[#1E1E1E] cursor-pointer">
                    Remember me
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-[#FFD93D] to-[#FF6B35] text-white shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>

              <div className="text-center mt-6">
                <span className="text-[#1E1E1E]">Don't have an account? </span>
                <button
                  onClick={() => navigate("/signup")}
                  className="text-[#FF6B35] font-semibold hover:text-[#FFD93D] transition-colors"
                >
                  Sign up
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
