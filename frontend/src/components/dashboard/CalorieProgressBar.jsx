export default function CalorieProgressBar({ summary }) {
  const consumed = summary?.food?.consumed || 0;
  const goal = summary?.goal || 0;
  const burned = summary?.workout?.burned || 0;
  const remaining = summary?.summary?.remaining || 0;
  const progress = summary?.summary?.progressPercent || 0;
  const status = summary?.summary?.status || "No status";

  const circleStyle = {
    background: `conic-gradient(#b92a05 ${progress * 3.6}deg, #fff4cf 0deg)`,
  };

  return (
    <section className="rounded-2xl bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div className="flex items-center justify-center">
          <div
            style={circleStyle}
            className="flex h-56 w-56 items-center justify-center rounded-full"
          >
            <div className="flex h-44 w-44 flex-col items-center justify-center rounded-full bg-white">
              <span className="text-4xl font-bold text-[#B72A05]">
                {consumed}
              </span>
              <span className="text-lg tracking-wide text-[#1E1E1E]">
                KCAL
              </span>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#1E1E1E]">
              Calorie Tracker
            </h2>

            <span className="rounded-full bg-green-200 px-4 py-2 font-semibold text-green-700">
              {status}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[#FFF8EF] p-5">
              <p className="text-[#5E4A33]">Daily Goal</p>
              <p className="mt-2 text-xl font-semibold text-[#1E1E1E]">
                {goal} kcal
              </p>
            </div>

            <div className="rounded-xl bg-[#FFF8EF] p-5">
              <p className="text-[#5E4A33]">Burned</p>
              <p className="mt-2 text-xl font-semibold text-[#B72A05]">
                {burned} kcal
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-[#EFE3D2] pt-6 flex items-center justify-between">
            <span className="text-lg text-[#3A2A1A]">
              Remaining for today:
            </span>

            <span className="text-xl font-semibold text-[#6B4F00]">
              {remaining} kcal
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
