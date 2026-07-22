import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../components/common/Navbar";
import CalorieProgressBar from "../components/dashboard/CalorieProgressBar";
import FindConnectPanel from "../components/dashboard/FindConnectPanel";
import LogMealModal from "../components/dashboard/LogMealModal";
import LogWorkoutModal from "../components/dashboard/LogWorkoutModal";
import { fetchTodaySummary } from "../redux/slices/dashboardSlice";
import { fetchTodayMeals } from "../redux/slices/mealSlice";
import { fetchTodayWorkouts } from "../redux/slices/workoutSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const [isLogMealOpen, setIsLogMealOpen] = useState(false);
  const [isLogWorkoutOpen, setIsLogWorkoutOpen] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const { summary, isLoading, error } = useSelector((state) => state.dashboard);
  const {
    todayMeals,
    isLoading: mealsLoading,
    error: mealsError,
  } = useSelector((state) => state.meal);
  const {
    todayWorkouts,
    isLoading: workoutsLoading,
    error: workoutsError,
  } = useSelector((state) => state.workout);

  useEffect(() => {
    dispatch(fetchTodaySummary());
    dispatch(fetchTodayMeals());
    dispatch(fetchTodayWorkouts());
  }, [dispatch]);

  const mealList = todayMeals?.mealsByType
    ? Object.entries(todayMeals.mealsByType).flatMap(([mealType, meals]) =>
        meals.map((meal) => ({
          ...meal,
          mealType,
        }))
      )
    : [];
  const workoutList = todayWorkouts?.workouts || [];

  if (isLoading) {
    return <div>Loading dashboard...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      <Navbar />

      <main className="px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#1E1E1E]">
            Good Morning {user?.username || "Buddy"}!
          </h1>

          <p className="mt-2 text-[#3A2A1A]">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="mb-8 flex justify-end">
          <button
            type="button"
            onClick={() => setIsLogWorkoutOpen(true)}
            className="rounded-xl bg-[#FFD93D] px-8 py-4 text-lg font-semibold text-[#6B4F00] shadow-sm transition hover:bg-[#ffcf21]"
          >
            + Log Workout
          </button>
        </div>

        <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
          <CalorieProgressBar summary={summary} />
          <FindConnectPanel />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="flex items-center justify-between bg-[#EFE7D8] px-6 py-5">
              <h2 className="text-2xl font-bold text-[#1E1E1E]">
                Today's Meals
              </h2>

              <button
                type="button"
                onClick={() => setIsLogMealOpen(true)}
                className="font-semibold text-[#B72A05]"
              >
                + Log Meal
              </button>
            </div>

            <div className="p-6">
              {mealsLoading && (
                <p className="text-[#5E4A33]">Loading meals...</p>
              )}

              {mealsError && <p className="text-red-600">{mealsError}</p>}

              {!mealsLoading && mealList.length === 0 && (
                <div className="rounded-xl bg-[#FFF8EF] p-6 text-[#5E4A33]">
                  No meals logged today.
                </div>
              )}

              <div className="space-y-5">
                {mealList.map((meal) => (
                  <div
                    key={meal._id}
                    className="flex items-center justify-between rounded-xl bg-[#FFF8EF] p-4"
                  >
                    <div>
                      <p className="font-semibold capitalize text-[#1E1E1E]">
                        {meal.mealType}
                      </p>

                      <p className="mt-1 text-[#3A2A1A]">{meal.mealName}</p>

                      <p className="mt-1 text-sm text-[#7A6A55]">
                        {meal.quantity}
                        {meal.estimatedGrams
                          ? ` • approx ${Math.round(meal.estimatedGrams)}g`
                          : ""}
                      </p>
                    </div>

                    <p className="font-semibold text-[#6B4F00]">
                      {Math.round(meal.nutrition?.calories || 0)} kcal
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="flex items-center justify-between bg-[#EFE7D8] px-6 py-5">
              <h2 className="text-2xl font-bold text-[#1E1E1E]">
                Today's Workouts
              </h2>

              <button
                type="button"
                onClick={() => setIsLogWorkoutOpen(true)}
                className="rounded-lg bg-[#B72A05] px-4 py-2 font-semibold text-white"
              >
                New Session
              </button>
            </div>

            <div className="p-6">
              {workoutsLoading && (
                <p className="text-[#5E4A33]">Loading workouts...</p>
              )}

              {workoutsError && <p className="text-red-600">{workoutsError}</p>}

              {!workoutsLoading && workoutList.length === 0 && (
                <div className="rounded-xl bg-[#FFF8EF] p-6 text-[#5E4A33]">
                  No workouts logged today.
                </div>
              )}

              <div className="space-y-5">
                {workoutList.map((workout) => (
                  <div
                    key={workout._id}
                    className="flex items-center justify-between rounded-xl border-l-4 border-[#B72A05] bg-[#FFF8EF] p-4"
                  >
                    <div>
                      <p className="font-semibold capitalize text-[#1E1E1E]">
                        {workout.exerciseName}
                      </p>

                      <p className="mt-1 text-sm capitalize text-[#7A6A55]">
                        {workout.duration} mins
                        {workout.muscleGroup
                          ? ` • ${workout.muscleGroup}`
                          : ""}
                      </p>

                      <p className="mt-1 text-sm text-[#B72A05]">
                        {Math.round(workout.caloriesBurned || 0)} kcal burned
                      </p>
                    </div>

                    <p className="font-semibold text-[#6B4F00]">
                      {workout.sets || 0} x {workout.reps || 0}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      <LogMealModal
        isOpen={isLogMealOpen}
        onClose={() => setIsLogMealOpen(false)}
      />
      <LogWorkoutModal
        isOpen={isLogWorkoutOpen}
        onClose={() => setIsLogWorkoutOpen(false)}
      />
    </div>
  );
}
