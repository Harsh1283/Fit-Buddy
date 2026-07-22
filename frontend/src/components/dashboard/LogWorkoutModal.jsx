import { useState } from "react";
import { FaDumbbell, FaTimes } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { fetchTodaySummary } from "../../redux/slices/dashboardSlice";
import {
  clearWorkoutLogError,
  fetchTodayWorkouts,
  logWorkoutEntry,
} from "../../redux/slices/workoutSlice";

const muscleGroups = [
  "chest",
  "back",
  "legs",
  "shoulders",
  "arms",
  "cardio",
  "core",
];

const equipmentOptions = [
  "body weight",
  "dumbbell",
  "barbell",
  "machine",
  "cable",
  "kettlebell",
  "treadmill",
  "cycle",
];

export default function LogWorkoutModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { isLogging, logError } = useSelector((state) => state.workout);

  const [formData, setFormData] = useState({
    exerciseName: "",
    workoutType: "strength",
    muscleGroup: "chest",
    equipment: "body weight",
    weightUsed: 0,
    weightUnit: "kg",
    distance: 0,
    distanceUnit: "km",
    sets: 3,
    reps: 10,
    duration: 30,
  });

  if (!isOpen) {
    return null;
  }

  const closeModal = () => {
    dispatch(clearWorkoutLogError());
    setFormData({
      exerciseName: "",
      workoutType: "strength",
      muscleGroup: "chest",
      equipment: "body weight",
      weightUsed: 0,
      weightUnit: "kg",
      distance: 0,
      distanceUnit: "km",
      sets: 3,
      reps: 10,
      duration: 30,
    });
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(
      logWorkoutEntry({
        ...formData,
        weightUsed: Number(formData.weightUsed),
        distance: Number(formData.distance),
        sets: Number(formData.sets),
        reps: Number(formData.reps),
        duration: Number(formData.duration),
      })
    );

    if (logWorkoutEntry.fulfilled.match(result)) {
      await Promise.all([
        dispatch(fetchTodayWorkouts()),
        dispatch(fetchTodaySummary()),
      ]);
      closeModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-[0_20px_60px_rgb(0,0,0,0.2)]">
        <div className="flex items-center justify-between border-b border-[#EFE3D2] px-6 py-5">
          <div className="flex items-center gap-3">
            <FaDumbbell className="h-5 w-5 text-[#B72A05]" />
            <h2 className="text-2xl font-bold text-[#1E1E1E]">
              Log Workout
            </h2>
          </div>

          <button
            type="button"
            onClick={closeModal}
            className="rounded-full p-2 text-[#5E4A33] transition hover:bg-[#FFF4CF]"
            aria-label="Close log workout modal"
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {logError && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {logError}
            </p>
          )}

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#1E1E1E]">
              Workout type
            </span>
            <div className="grid grid-cols-2 gap-3">
              {["strength", "cardio"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      workoutType: type,
                      muscleGroup: type === "cardio" ? "cardio" : "chest",
                    })
                  }
                  className={`h-11 rounded-xl text-sm font-semibold capitalize transition ${
                    formData.workoutType === type
                      ? "bg-[#B72A05] text-white"
                      : "bg-[#FFF4CF] text-[#5E4A33] hover:bg-[#FFE6A3]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="exerciseName"
              className="block text-sm font-semibold text-[#1E1E1E]"
            >
              Exercise name
            </label>
            <input
              id="exerciseName"
              type="text"
              placeholder="Example: running, bench press, squat"
              value={formData.exerciseName}
              onChange={(event) =>
                setFormData({ ...formData, exerciseName: event.target.value })
              }
              className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="muscleGroup"
                className="block text-sm font-semibold text-[#1E1E1E]"
              >
                Muscle group
              </label>
              <select
                id="muscleGroup"
                value={formData.muscleGroup}
                onChange={(event) =>
                  setFormData({ ...formData, muscleGroup: event.target.value })
                }
                className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 capitalize outline-none focus:ring-2 focus:ring-[#FFD93D]"
              >
                {(formData.workoutType === "cardio"
                  ? ["cardio"]
                  : muscleGroups.filter((muscle) => muscle !== "cardio")
                ).map((muscle) => (
                  <option key={muscle} value={muscle}>
                    {muscle}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="equipment"
                className="block text-sm font-semibold text-[#1E1E1E]"
              >
                Equipment
              </label>
              <select
                id="equipment"
                value={formData.equipment}
                onChange={(event) =>
                  setFormData({ ...formData, equipment: event.target.value })
                }
                className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 capitalize outline-none focus:ring-2 focus:ring-[#FFD93D]"
              >
                {equipmentOptions.map((equipment) => (
                  <option key={equipment} value={equipment}>
                    {equipment}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formData.workoutType === "strength" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="weightUsed"
                  className="block text-sm font-semibold text-[#1E1E1E]"
                >
                  Weight used
                </label>
                <input
                  id="weightUsed"
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.weightUsed}
                  onChange={(event) =>
                    setFormData({ ...formData, weightUsed: event.target.value })
                  }
                  className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="weightUnit"
                  className="block text-sm font-semibold text-[#1E1E1E]"
                >
                  Weight unit
                </label>
                <select
                  id="weightUnit"
                  value={formData.weightUnit}
                  onChange={(event) =>
                    setFormData({ ...formData, weightUnit: event.target.value })
                  }
                  className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                >
                  <option value="kg">kg</option>
                  <option value="lb">lb</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="distance"
                  className="block text-sm font-semibold text-[#1E1E1E]"
                >
                  Distance
                </label>
                <input
                  id="distance"
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.distance}
                  onChange={(event) =>
                    setFormData({ ...formData, distance: event.target.value })
                  }
                  className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="distanceUnit"
                  className="block text-sm font-semibold text-[#1E1E1E]"
                >
                  Distance unit
                </label>
                <select
                  id="distanceUnit"
                  value={formData.distanceUnit}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      distanceUnit: event.target.value,
                    })
                  }
                  className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                >
                  <option value="km">km</option>
                  <option value="mi">mi</option>
                </select>
              </div>
            </div>
          )}

          <div
            className={`grid gap-4 ${
              formData.workoutType === "strength"
                ? "sm:grid-cols-3"
                : "sm:grid-cols-1"
            }`}
          >
            {formData.workoutType === "strength" && (
              <div className="space-y-2">
              <label
                htmlFor="sets"
                className="block text-sm font-semibold text-[#1E1E1E]"
              >
                Sets
              </label>
              <input
                id="sets"
                type="number"
                min="1"
                value={formData.sets}
                onChange={(event) =>
                  setFormData({ ...formData, sets: event.target.value })
                }
                className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
              />
            </div>
            )}

            {formData.workoutType === "strength" && (
              <div className="space-y-2">
              <label
                htmlFor="reps"
                className="block text-sm font-semibold text-[#1E1E1E]"
              >
                Reps
              </label>
              <input
                id="reps"
                type="number"
                min="1"
                value={formData.reps}
                onChange={(event) =>
                  setFormData({ ...formData, reps: event.target.value })
                }
                className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
              />
            </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="duration"
                className="block text-sm font-semibold text-[#1E1E1E]"
              >
                Duration mins
              </label>
              <input
                id="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={(event) =>
                  setFormData({ ...formData, duration: event.target.value })
                }
                className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLogging}
            className="flex h-14 w-full items-center justify-center rounded-xl bg-[#B72A05] px-5 text-lg font-bold text-white transition hover:bg-[#9f2405] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLogging ? "Logging Workout..." : "Save Workout"}
          </button>
        </form>
      </div>
    </div>
  );
}
