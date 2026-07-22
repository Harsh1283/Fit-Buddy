import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Dumbbell, Sun, ArrowRight, Flame, Zap, TrendingUp } from "lucide-react";
import { registerUser } from "../../redux/slices/authSlice";

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    age: "",
    city: "",
    gender: "",
    goal: "",
    weight: "",
    height: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      Username: formData.username,
      email: formData.email,
      password: formData.password,
      age: Number(formData.age),
      city: formData.city,
      gender: formData.gender.toLowerCase(),
      goal: formData.goal,
      weight: Number(formData.weight),
      height: Number(formData.height),
    };

    const result = await dispatch(registerUser(payload));

    if (registerUser.fulfilled.match(result)) {
      navigate("/login");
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

      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="relative">
              <Sun className="w-10 h-10 text-[#FFD93D]" />
              <Dumbbell className="w-6 h-6 text-[#FF6B35] absolute top-2 left-2" />
            </div>
            <h1 className="text-4xl font-bold text-[#1E1E1E]">FitBuddy</h1>
          </div>
          <p className="text-[#FF6B35] font-semibold tracking-wide">
            Rise. Train. Conquer.
          </p>
        </div>

        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <div className="text-center pt-8 pb-6">
            <h2 className="text-3xl font-bold text-[#1E1E1E]">
              Let's Get You Started!
            </h2>
          </div>

          <div className="px-8 pb-8">
            {error && (
              <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="username" className="block text-sm font-semibold text-[#1E1E1E]">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  placeholder="Choose a username"
                  className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  required
                />
              </div>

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
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-semibold text-[#1E1E1E]">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Create a strong password"
                  className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="age" className="block text-sm font-semibold text-[#1E1E1E]">
                    Age
                  </label>
                  <input
                    id="age"
                    type="number"
                    placeholder="25"
                    className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                    value={formData.age}
                    onChange={(e) =>
                      setFormData({ ...formData, age: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="city" className="block text-sm font-semibold text-[#1E1E1E]">
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    placeholder="Your city"
                    className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1E1E1E]">
                  Gender
                </label>

                <div className="flex gap-3">
                  {["male", "female", "other"].map((gender) => (
                    <button
                      key={gender}
                      type="button"
                      onClick={() => setFormData({ ...formData, gender })}
                      className={`flex-1 h-12 rounded-full font-semibold capitalize transition-all ${
                        formData.gender === gender
                          ? "bg-gradient-to-r from-[#FFD93D] to-[#FF6B35] text-white shadow-lg"
                          : "bg-[#F5F5F5] text-[#1E1E1E] hover:bg-[#FFD93D]/20"
                      }`}
                    >
                      {gender}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#1E1E1E]">
                  Your Goal
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, goal: "lose weight" })
                    }
                    className={`p-4 rounded-2xl font-semibold transition-all text-center ${
                      formData.goal === "lose weight"
                        ? "bg-gradient-to-br from-[#FF6B35] to-[#FF8C61] text-white shadow-lg scale-105"
                        : "bg-[#F5F5F5] text-[#1E1E1E] hover:bg-[#FF6B35]/10"
                    }`}
                  >
                    <Flame className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-sm">Lose Weight</div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, goal: "gain muscle" })
                    }
                    className={`p-4 rounded-2xl font-semibold transition-all text-center ${
                      formData.goal === "gain muscle"
                        ? "bg-gradient-to-br from-[#FFD93D] to-[#FFE166] text-[#1E1E1E] shadow-lg scale-105"
                        : "bg-[#F5F5F5] text-[#1E1E1E] hover:bg-[#FFD93D]/20"
                    }`}
                  >
                    <TrendingUp className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-sm">Gain Muscle</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, goal: "maintain" })}
                    className={`p-4 rounded-2xl font-semibold transition-all text-center ${
                      formData.goal === "maintain"
                        ? "bg-gradient-to-br from-[#6BCB77] to-[#8FD89F] text-white shadow-lg scale-105"
                        : "bg-[#F5F5F5] text-[#1E1E1E] hover:bg-[#6BCB77]/10"
                    }`}
                  >
                    <Zap className="w-6 h-6 mx-auto mb-1" />
                    <div className="text-sm">Maintain</div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="weight" className="block text-sm font-semibold text-[#1E1E1E]">
                    Weight kg
                  </label>
                  <input
                    id="weight"
                    type="number"
                    placeholder="70"
                    className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                    value={formData.weight}
                    onChange={(e) =>
                      setFormData({ ...formData, weight: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="height" className="block text-sm font-semibold text-[#1E1E1E]">
                    Height cm
                  </label>
                  <input
                    id="height"
                    type="number"
                    placeholder="175"
                    className="w-full bg-[#F5F5F5] border-0 h-12 rounded-xl px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                    value={formData.height}
                    onChange={(e) =>
                      setFormData({ ...formData, height: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-[#FFD93D] to-[#FF6B35] hover:from-[#FFE166] hover:to-[#FF8C61] text-white shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isLoading ? "Creating Account..." : "Get Started"}
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            <div className="text-center mt-6">
              <span className="text-[#1E1E1E]">Already have an account? </span>
              <button
                onClick={() => navigate("/login")}
                className="text-[#FF6B35] font-semibold hover:text-[#FFD93D] transition-colors"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
