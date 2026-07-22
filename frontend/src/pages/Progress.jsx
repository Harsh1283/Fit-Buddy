import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Dumbbell,
  Flame,
  Loader2,
  Salad,
  Target,
  TrendingUp,
} from "lucide-react";
import Navbar from "../components/common/Navbar";
import mealService from "../services/mealService";
import workoutService from "../services/workoutService";
import { useSelector } from "react-redux";

const dayFormatter = new Intl.DateTimeFormat("en-IN", { weekday: "short" });

const getDateKey = (value) => {
  const date = value ? new Date(value) : new Date();
  return date.toISOString().slice(0, 10);
};

const round = (value) => Math.round((Number(value) || 0) * 10) / 10;

const buildWeek = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    return {
      key: getDateKey(date),
      label: dayFormatter.format(date),
      consumed: 0,
      burned: 0,
      workouts: 0,
      minutes: 0,
    };
  });
};

const getGoalMessage = (goal, netCalories) => {
  if (goal === "lose weight") {
    return netCalories <= 0
      ? "Strong deficit trend. Keep protein steady and recovery honest."
      : "A lighter dinner or one more walk can pull the week toward deficit.";
  }

  if (goal === "gain muscle") {
    return netCalories > 0
      ? "Surplus is supporting muscle gain. Match it with progressive sessions."
      : "Add a protein-rich meal to support your muscle gain target.";
  }

  return Math.abs(netCalories) < 700
    ? "Your week is close to maintenance. Nice and steady."
    : "Bring intake and activity closer together for maintenance.";
};

export default function Progress() {
  const { user } = useSelector((state) => state.auth);
  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProgress = async () => {
      setIsLoading(true);
      setError("");

      try {
        const [mealResponse, workoutResponse] = await Promise.all([
          mealService.getAllMeals(1, 200),
          workoutService.getAllWorkouts(1, 200),
        ]);

        setMeals(mealResponse.data?.meals || []);
        setWorkouts(workoutResponse.data?.workouts || []);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Could not load progress data."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadProgress();
  }, []);

  const stats = useMemo(() => {
    const week = buildWeek();
    const weekMap = new Map(week.map((day) => [day.key, day]));
    const mealDays = new Set();
    const workoutDays = new Set();
    const muscleTotals = {};
    const mealTypeTotals = {};
    const macros = { protein: 0, carbs: 0, fat: 0 };

    meals.forEach((meal) => {
      const key = getDateKey(meal.loggedAt);
      const nutrition = meal.nutrition || {};

      mealDays.add(key);
      macros.protein += Number(nutrition.protein) || 0;
      macros.carbs += Number(nutrition.carbs) || 0;
      macros.fat += Number(nutrition.fat) || 0;

      const type = meal.mealType || "meal";
      mealTypeTotals[type] = (mealTypeTotals[type] || 0) + 1;

      if (weekMap.has(key)) {
        weekMap.get(key).consumed += Number(nutrition.calories) || 0;
      }
    });

    workouts.forEach((workout) => {
      const key = getDateKey(workout.loggedAt);
      const muscle = workout.muscleGroup || "other";

      workoutDays.add(key);
      muscleTotals[muscle] = (muscleTotals[muscle] || 0) + 1;

      if (weekMap.has(key)) {
        const day = weekMap.get(key);
        day.burned += Number(workout.caloriesBurned) || 0;
        day.workouts += 1;
        day.minutes += Number(workout.duration) || 0;
      }
    });

    const totals = week.reduce(
      (sum, day) => ({
        consumed: sum.consumed + day.consumed,
        burned: sum.burned + day.burned,
        workouts: sum.workouts + day.workouts,
        minutes: sum.minutes + day.minutes,
      }),
      { consumed: 0, burned: 0, workouts: 0, minutes: 0 }
    );

    const sortedMuscles = Object.entries(muscleTotals).sort((a, b) => b[1] - a[1]);
    const sortedMealTypes = Object.entries(mealTypeTotals).sort((a, b) => b[1] - a[1]);
    const netCalories = totals.consumed - totals.burned;
    const workoutStreak = getCurrentStreak(workoutDays);
    const mealStreak = getCurrentStreak(mealDays);

    return {
      week: week.map((day) => ({
        ...day,
        consumed: round(day.consumed),
        burned: round(day.burned),
        minutes: round(day.minutes),
      })),
      totals: {
        consumed: round(totals.consumed),
        burned: round(totals.burned),
        workouts: totals.workouts,
        minutes: round(totals.minutes),
        netCalories: round(netCalories),
      },
      macros: {
        protein: round(macros.protein),
        carbs: round(macros.carbs),
        fat: round(macros.fat),
      },
      topMuscle: sortedMuscles[0]?.[0] || "No workouts yet",
      topMealType: sortedMealTypes[0]?.[0] || "No meals yet",
      muscleDistribution: sortedMuscles.slice(0, 5),
      workoutStreak,
      mealStreak,
      goalMessage: getGoalMessage(user?.goal, netCalories),
    };
  }, [meals, workouts, user?.goal]);

  const maxCalories = Math.max(
    ...stats.week.map((day) => Math.max(day.consumed, day.burned)),
    1
  );
  const maxMinutes = Math.max(...stats.week.map((day) => day.minutes), 1);
  const maxMacro = Math.max(
    stats.macros.protein,
    stats.macros.carbs,
    stats.macros.fat,
    1
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFFDF5]">
        <Navbar />
        <div className="flex min-h-[70vh] items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-[#B72A05]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      <Navbar />

      <main className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#B72A05]">
              Progress
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#1E1E1E] sm:text-4xl">
              Your last 7 days
            </h1>
            <p className="mt-2 max-w-2xl text-[#6F604D]">
              Calories, workout consistency, streaks, and training focus from your recent logs.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFF4CF] px-5 py-4 text-[#6B4F00]">
            <p className="text-sm font-semibold uppercase tracking-wide">Goal</p>
            <p className="mt-1 text-xl font-bold capitalize">
              {user?.goal || "Set your profile goal"}
            </p>
          </div>
        </div>

        {error && (
          <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Salad}
            label="Calories eaten"
            value={`${stats.totals.consumed} kcal`}
            detail={`Top meal: ${stats.topMealType}`}
          />
          <StatCard
            icon={Flame}
            label="Calories burned"
            value={`${stats.totals.burned} kcal`}
            detail={`${stats.totals.workouts} workouts logged`}
          />
          <StatCard
            icon={Dumbbell}
            label="Workout minutes"
            value={`${stats.totals.minutes} min`}
            detail={`Most trained: ${stats.topMuscle}`}
          />
          <StatCard
            icon={Target}
            label="Net calories"
            value={`${stats.totals.netCalories} kcal`}
            detail={stats.goalMessage}
          />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-2xl border border-[#EFE3D2] bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <BarChart3 className="h-6 w-6 text-[#B72A05]" />
              <h2 className="text-xl font-bold text-[#1E1E1E]">
                Weekly calories
              </h2>
            </div>

            <div className="grid min-h-72 grid-cols-7 items-end gap-3">
              {stats.week.map((day) => (
                <div key={day.key} className="flex h-72 flex-col justify-end gap-2">
                  <div className="flex flex-1 items-end gap-1">
                    <div
                      className="w-full rounded-t-lg bg-[#FFD93D]"
                      style={{
                        height: `${Math.max((day.consumed / maxCalories) * 100, 4)}%`,
                      }}
                      title={`${day.consumed} kcal eaten`}
                    />
                    <div
                      className="w-full rounded-t-lg bg-[#B72A05]"
                      style={{
                        height: `${Math.max((day.burned / maxCalories) * 100, 4)}%`,
                      }}
                      title={`${day.burned} kcal burned`}
                    />
                  </div>
                  <p className="text-center text-sm font-semibold text-[#6F604D]">
                    {day.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex gap-5 text-sm font-semibold text-[#6F604D]">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#FFD93D]" />
                Eaten
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#B72A05]" />
                Burned
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE3D2] bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Activity className="h-6 w-6 text-[#B72A05]" />
              <h2 className="text-xl font-bold text-[#1E1E1E]">
                Workout minutes
              </h2>
            </div>

            <div className="space-y-4">
              {stats.week.map((day) => (
                <div key={day.key}>
                  <div className="mb-1 flex justify-between text-sm font-semibold text-[#6F604D]">
                    <span>{day.label}</span>
                    <span>{day.minutes} min</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-[#FFF4CF]">
                    <div
                      className="h-full rounded-full bg-[#B72A05]"
                      style={{ width: `${Math.max((day.minutes / maxMinutes) * 100, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <Panel title="Streaks" icon={TrendingUp}>
            <div className="grid grid-cols-2 gap-4">
              <MiniMetric label="Workout streak" value={`${stats.workoutStreak} days`} />
              <MiniMetric label="Meal log streak" value={`${stats.mealStreak} days`} />
            </div>
          </Panel>

          <Panel title="Macros" icon={Salad}>
            <div className="space-y-3">
              <MacroBar label="Protein" value={stats.macros.protein} max={maxMacro} color="#B72A05" />
              <MacroBar label="Carbs" value={stats.macros.carbs} max={maxMacro} color="#FFD93D" />
              <MacroBar label="Fat" value={stats.macros.fat} max={maxMacro} color="#1E1E1E" />
            </div>
          </Panel>

          <Panel title="Muscle focus" icon={Dumbbell}>
            {stats.muscleDistribution.length === 0 ? (
              <p className="rounded-xl bg-[#FFF8EF] p-4 text-[#6F604D]">
                Log workouts to see your training split.
              </p>
            ) : (
              <div className="space-y-3">
                {stats.muscleDistribution.map(([muscle, count]) => (
                  <div
                    key={muscle}
                    className="flex items-center justify-between rounded-xl bg-[#FFF8EF] px-4 py-3"
                  >
                    <span className="font-semibold capitalize text-[#1E1E1E]">
                      {muscle}
                    </span>
                    <span className="font-bold text-[#B72A05]">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </section>
      </main>
    </div>
  );
}

function getCurrentStreak(days) {
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (days.has(getDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div className="rounded-2xl border border-[#EFE3D2] bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4CF]">
        <Icon className="h-6 w-6 text-[#B72A05]" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wide text-[#8A7357]">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-[#1E1E1E]">{value}</p>
      <p className="mt-2 text-sm text-[#6F604D]">{detail}</p>
    </div>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <div className="rounded-2xl border border-[#EFE3D2] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <Icon className="h-6 w-6 text-[#B72A05]" />
        <h2 className="text-xl font-bold text-[#1E1E1E]">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div className="rounded-xl bg-[#FFF8EF] p-4">
      <p className="text-sm font-semibold text-[#6F604D]">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#B72A05]">{value}</p>
    </div>
  );
}

function MacroBar({ label, value, max, color }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold text-[#6F604D]">
        <span>{label}</span>
        <span>{value}g</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-[#FFF4CF]">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min((value / max) * 100, 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
