import { useState } from "react";
import { FaTimes, FaUtensils } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { fetchTodaySummary } from "../../redux/slices/dashboardSlice";
import {
  clearMealLogError,
  fetchTodayMeals,
  logMealEntry,
} from "../../redux/slices/mealSlice";

const mealTypes = ["breakfast", "lunch", "dinner", "snack"];
const units = ["grams", "kg", "bowl", "cup", "plate", "piece", "egg", "roti", "slice", "serving"];

export default function LogMealModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { isLogging, logError } = useSelector((state) => state.meal);

  const [formData, setFormData] = useState({
    mealName: "",
    amount: 1,
    unit: "serving",
    mealType: "breakfast",
  });

  if (!isOpen) {
    return null;
  }

  const closeModal = () => {
    dispatch(clearMealLogError());
    setFormData({
      mealName: "",
      amount: 1,
      unit: "serving",
      mealType: "breakfast",
    });
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const result = await dispatch(
      logMealEntry({
        ...formData,
        amount: Number(formData.amount),
        quantity: `${formData.amount} ${formData.unit}`,
      })
    );

    if (logMealEntry.fulfilled.match(result)) {
      await Promise.all([
        dispatch(fetchTodayMeals()),
        dispatch(fetchTodaySummary()),
      ]);
      closeModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-[0_20px_60px_rgb(0,0,0,0.2)]">
        <div className="flex items-center justify-between border-b border-[#EFE3D2] px-6 py-5">
          <div className="flex items-center gap-3">
            <FaUtensils className="h-5 w-5 text-[#B72A05]" />
            <h2 className="text-2xl font-bold text-[#1E1E1E]">Log Meal</h2>
          </div>

          <button
            type="button"
            onClick={closeModal}
            className="rounded-full p-2 text-[#5E4A33] transition hover:bg-[#FFF4CF]"
            aria-label="Close log meal modal"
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
            <label
              htmlFor="mealName"
              className="block text-sm font-semibold text-[#1E1E1E]"
            >
              Food name
            </label>
            <input
              id="mealName"
              type="text"
              placeholder="Example: grilled chicken salad"
              value={formData.mealName}
              onChange={(event) =>
                setFormData({ ...formData, mealName: event.target.value })
              }
              className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="quantity"
              className="block text-sm font-semibold text-[#1E1E1E]"
            >
              Amount
            </label>
            <input
              id="quantity"
              type="number"
              min="0.1"
              step="0.1"
              placeholder="Example: 2"
              value={formData.amount}
              onChange={(event) =>
                setFormData({ ...formData, amount: event.target.value })
              }
              className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 outline-none focus:ring-2 focus:ring-[#FFD93D]"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="unit"
              className="block text-sm font-semibold text-[#1E1E1E]"
            >
              Unit
            </label>
            <select
              id="unit"
              value={formData.unit}
              onChange={(event) =>
                setFormData({ ...formData, unit: event.target.value })
              }
              className="h-12 w-full rounded-xl border border-[#E3D6C2] bg-[#FFF8EF] px-4 capitalize outline-none focus:ring-2 focus:ring-[#FFD93D]"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#1E1E1E]">
              Meal type
            </span>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {mealTypes.map((mealType) => (
                <button
                  key={mealType}
                  type="button"
                  onClick={() => setFormData({ ...formData, mealType })}
                  className={`h-11 rounded-xl text-sm font-semibold capitalize transition ${
                    formData.mealType === mealType
                      ? "bg-[#B72A05] text-white"
                      : "bg-[#FFF4CF] text-[#5E4A33] hover:bg-[#FFE6A3]"
                  }`}
                >
                  {mealType}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLogging}
            className="flex h-14 w-full items-center justify-center rounded-xl bg-[#FF6B35] px-5 text-lg font-bold text-white transition hover:bg-[#e85b27] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLogging ? "Logging Meal..." : "Save Meal"}
          </button>
        </form>
      </div>
    </div>
  );
}
