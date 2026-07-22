import { useEffect } from "react";
import { FaDumbbell, FaFire, FaRulerVertical, FaUtensils, FaWeight } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import Navbar from "../components/common/Navbar";
import { fetchMealHistory } from "../redux/slices/mealSlice";
import { fetchWorkoutHistory } from "../redux/slices/workoutSlice";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatTime = (date) =>
  new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

export default function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const {
    mealHistory,
    isHistoryLoading: mealsLoading,
    historyError: mealsError,
  } = useSelector((state) => state.meal);
  const {
    workoutHistory,
    isHistoryLoading: workoutsLoading,
    historyError: workoutsError,
  } = useSelector((state) => state.workout);

  useEffect(() => {
    dispatch(fetchMealHistory({ page: 1, limit: 20 }));
    dispatch(fetchWorkoutHistory({ page: 1, limit: 20 }));
  }, [dispatch]);

  const totalMealCalories = mealHistory.reduce(
    (total, meal) => total + (meal.nutrition?.calories || 0),
    0
  );
  const totalWorkoutCalories = workoutHistory.reduce(
    (total, workout) => total + (workout.caloriesBurned || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      <Navbar />

      <main className="px-6 py-8">
        <section className="mb-8 rounded-2xl bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFD93D] text-3xl font-bold text-[#B72A05]">
                {user?.username?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div>
                <h1 className="text-4xl font-bold capitalize text-[#1E1E1E]">
                  {user?.username || "FitBuddy User"}
                </h1>
                <p className="mt-1 capitalize text-[#6F604D]">
                  {user?.city || "No city"} • {user?.goal || "No goal set"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#FFF8EF] p-4">
                <FaWeight className="mb-2 text-[#B72A05]" />
                <p className="text-sm text-[#6F604D]">Weight</p>
                <p className="font-bold text-[#1E1E1E]">{user?.weight || 0} kg</p>
              </div>
              <div className="rounded-xl bg-[#FFF8EF] p-4">
                <FaRulerVertical className="mb-2 text-[#B72A05]" />
                <p className="text-sm text-[#6F604D]">Height</p>
                <p className="font-bold text-[#1E1E1E]">{user?.height || 0} cm</p>
              </div>
              <div className="rounded-xl bg-[#FFF8EF] p-4">
                <FaFire className="mb-2 text-[#B72A05]" />
                <p className="text-sm text-[#6F604D]">Age</p>
                <p className="font-bold text-[#1E1E1E]">{user?.age || 0}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="mb-2 flex items-center gap-3">
              <FaUtensils className="text-[#B72A05]" />
              <h2 className="text-xl font-bold text-[#1E1E1E]">Recent Food</h2>
            </div>
            <p className="text-3xl font-bold text-[#6B4F00]">
              {Math.round(totalMealCalories)} kcal
            </p>
            <p className="mt-1 text-sm text-[#6F604D]">
              Across last {mealHistory.length} logged meals
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="mb-2 flex items-center gap-3">
              <FaDumbbell className="text-[#B72A05]" />
              <h2 className="text-xl font-bold text-[#1E1E1E]">Recent Burn</h2>
            </div>
            <p className="text-3xl font-bold text-[#B72A05]">
              {Math.round(totalWorkoutCalories)} kcal
            </p>
            <p className="mt-1 text-sm text-[#6F604D]">
              Across last {workoutHistory.length} logged workouts
            </p>
          </div>
        </section>

        <section className="grid gap-8 xl:grid-cols-2">
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="bg-[#EFE7D8] px-6 py-5">
              <h2 className="text-2xl font-bold text-[#1E1E1E]">
                Meal History
              </h2>
            </div>

            <div className="max-h-[34rem] space-y-4 overflow-y-auto p-6">
              {mealsLoading && <p className="text-[#6F604D]">Loading meals...</p>}
              {mealsError && <p className="text-red-600">{mealsError}</p>}
              {!mealsLoading && mealHistory.length === 0 && (
                <p className="rounded-xl bg-[#FFF8EF] p-5 text-[#6F604D]">
                  No meals logged yet.
                </p>
              )}

              {mealHistory.map((meal) => (
                <div
                  key={meal._id}
                  className="rounded-xl bg-[#FFF8EF] p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold capitalize text-[#1E1E1E]">
                        {meal.mealName}
                      </p>
                      <p className="mt-1 text-sm capitalize text-[#6F604D]">
                        {meal.mealType} • {meal.quantity || "1 serving"}
                      </p>
                      <p className="mt-1 text-xs text-[#8A7B68]">
                        {formatDate(meal.loggedAt)} at {formatTime(meal.loggedAt)}
                      </p>
                    </div>
                    <p className="font-bold text-[#6B4F00]">
                      {Math.round(meal.nutrition?.calories || 0)} kcal
                    </p>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                    <span>Protein {Math.round(meal.nutrition?.protein || 0)}g</span>
                    <span>Carbs {Math.round(meal.nutrition?.carbs || 0)}g</span>
                    <span>Fat {Math.round(meal.nutrition?.fat || 0)}g</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <div className="bg-[#EFE7D8] px-6 py-5">
              <h2 className="text-2xl font-bold text-[#1E1E1E]">
                Workout History
              </h2>
            </div>

            <div className="max-h-[34rem] space-y-4 overflow-y-auto p-6">
              {workoutsLoading && (
                <p className="text-[#6F604D]">Loading workouts...</p>
              )}
              {workoutsError && <p className="text-red-600">{workoutsError}</p>}
              {!workoutsLoading && workoutHistory.length === 0 && (
                <p className="rounded-xl bg-[#FFF8EF] p-5 text-[#6F604D]">
                  No workouts logged yet.
                </p>
              )}

              {workoutHistory.map((workout) => (
                <div
                  key={workout._id}
                  className="rounded-xl border-l-4 border-[#B72A05] bg-[#FFF8EF] p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold capitalize text-[#1E1E1E]">
                        {workout.exerciseName}
                      </p>
                      <p className="mt-1 text-sm capitalize text-[#6F604D]">
                        {workout.duration} mins • {workout.muscleGroup}
                      </p>
                      <p className="mt-1 text-xs text-[#8A7B68]">
                        {formatDate(workout.loggedAt)} at{" "}
                        {formatTime(workout.loggedAt)}
                      </p>
                    </div>
                    <p className="font-bold text-[#B72A05]">
                      {Math.round(workout.caloriesBurned || 0)} kcal
                    </p>
                  </div>

                  <p className="mt-4 text-sm text-[#6F604D]">
                    {workout.workoutType === "cardio"
                      ? `${workout.distance || 0} ${
                          workout.distanceUnit || "km"
                        } distance`
                      : `${workout.sets || 0} x ${workout.reps || 0} • ${
                          workout.weightUsed || 0
                        } ${workout.weightUnit || "kg"} • ${Math.round(
                          workout.volume || 0
                        )}kg volume`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
