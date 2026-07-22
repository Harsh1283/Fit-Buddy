import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Dumbbell,
  Loader2,
  PlayCircle,
  Search,
  Target,
} from "lucide-react";
import Navbar from "../../components/common/Navbar";
import {
  getExerciseVideo,
  getExercisesByMuscle,
  getMuscleGroups,
  searchExercises,
} from "../../services/exerciseService";

const fallbackMuscles = ["back", "cardio", "chest", "lower arms", "lower legs", "neck", "shoulders", "upper arms", "upper legs", "waist"];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export default function ExerciseExplorer() {
  const [muscles, setMuscles] = useState([]);
  const [selectedMuscle, setSelectedMuscle] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [video, setVideo] = useState(null);
  const [musclesLoading, setMusclesLoading] = useState(false);
  const [exercisesLoading, setExercisesLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [error, setError] = useState("");
  const [videoError, setVideoError] = useState("");

  const instructions = useMemo(() => {
    if (!selectedExercise?.instructions) return [];
    return Array.isArray(selectedExercise.instructions)
      ? selectedExercise.instructions
      : [selectedExercise.instructions];
  }, [selectedExercise]);

  useEffect(() => {
    const loadMuscles = async () => {
      setMusclesLoading(true);

      try {
        const data = await getMuscleGroups();
        setMuscles(Array.isArray(data) && data.length > 0 ? data : fallbackMuscles);
      } catch (err) {
        setMuscles(fallbackMuscles);
        setError(getErrorMessage(err, "Could not load muscle groups."));
      } finally {
        setMusclesLoading(false);
      }
    };

    loadMuscles();
  }, []);

  const loadVideo = async (exerciseName) => {
    setVideo(null);
    setVideoError("");
    setVideoLoading(true);

    try {
      const data = await getExerciseVideo(exerciseName);
      setVideo(data);
    } catch (err) {
      setVideoError(getErrorMessage(err, "Could not load a tutorial video."));
    } finally {
      setVideoLoading(false);
    }
  };

  const selectExercise = (exercise) => {
    setSelectedExercise(exercise);
    loadVideo(exercise.name);
  };

  const handleSearch = async (event) => {
    event.preventDefault();

    if (!searchTerm.trim()) {
      setError("Type an exercise name to search.");
      return;
    }

    setError("");
    setSelectedMuscle("");
    setExercisesLoading(true);

    try {
      const data = await searchExercises(searchTerm.trim());
      setExercises(data);
      selectExercise(data[0]);
    } catch (err) {
      setExercises([]);
      setSelectedExercise(null);
      setVideo(null);
      setError(getErrorMessage(err, "No exercises found."));
    } finally {
      setExercisesLoading(false);
    }
  };

  const handleMuscleSelect = async (muscle) => {
    setSelectedMuscle(muscle);
    setSearchTerm("");
    setError("");
    setExercisesLoading(true);

    try {
      const data = await getExercisesByMuscle(muscle);
      setExercises(data);
      selectExercise(data[0]);
    } catch (err) {
      setExercises([]);
      setSelectedExercise(null);
      setVideo(null);
      setError(getErrorMessage(err, `No exercises found for ${muscle}.`));
    } finally {
      setExercisesLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF5]">
      <Navbar />

      <main className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#B72A05]">
              Exercise library
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#1E1E1E] sm:text-4xl">
              Find form, muscles, and a tutorial video
            </h1>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex w-full max-w-xl overflow-hidden rounded-2xl border border-[#EFE3D2] bg-white shadow-sm"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 px-4">
              <Search className="h-5 w-5 shrink-0 text-[#7A6A55]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search bench press, squat, curls..."
                className="h-14 min-w-0 flex-1 bg-transparent text-[#1E1E1E] outline-none placeholder:text-[#9A8A75]"
              />
            </label>
            <button
              type="submit"
              disabled={exercisesLoading}
              className="flex h-14 items-center gap-2 bg-[#B72A05] px-5 font-semibold text-white transition hover:bg-[#9f2405] disabled:opacity-60"
            >
              {exercisesLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Search className="h-5 w-5" />
              )}
              Search
            </button>
          </form>
        </div>

        <div className="grid gap-6 xl:grid-cols-[280px_1fr_420px]">
          <aside className="rounded-2xl border border-[#EFE3D2] bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E1E1E]">Muscles</h2>
              {musclesLoading && (
                <Loader2 className="h-5 w-5 animate-spin text-[#B72A05]" />
              )}
            </div>

            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
              {muscles.map((muscle) => (
                <button
                  key={muscle}
                  type="button"
                  onClick={() => handleMuscleSelect(muscle)}
                  className={`flex min-h-11 items-center justify-between rounded-xl px-4 text-left font-semibold capitalize transition ${
                    selectedMuscle === muscle
                      ? "bg-[#FFD93D] text-[#6B4F00]"
                      : "bg-[#FFF8EF] text-[#3A2A1A] hover:bg-[#FFF1D6]"
                  }`}
                >
                  <span>{muscle}</span>
                  <Activity className="h-4 w-4" />
                </button>
              ))}
            </div>
          </aside>

          <section className="min-h-[640px] rounded-2xl border border-[#EFE3D2] bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#1E1E1E]">
                  {selectedMuscle
                    ? `${selectedMuscle} exercises`
                    : searchTerm
                    ? "Search results"
                    : "Choose a muscle or search"}
                </h2>
                <p className="mt-1 text-sm text-[#6F604D]">
                  {exercises.length} exercise{exercises.length === 1 ? "" : "s"}
                </p>
              </div>
              {exercisesLoading && (
                <Loader2 className="h-6 w-6 animate-spin text-[#B72A05]" />
              )}
            </div>

            {error && (
              <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {!exercisesLoading && exercises.length === 0 && (
              <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl bg-[#FFF8EF] p-8 text-center">
                <Dumbbell className="h-12 w-12 text-[#B72A05]" />
                <h3 className="mt-4 text-xl font-bold text-[#1E1E1E]">
                  Start with a muscle group
                </h3>
                <p className="mt-2 max-w-md text-[#6F604D]">
                  Pick a muscle or search by exercise name to see movement details and a video.
                </p>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {exercises.map((exercise) => (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => selectExercise(exercise)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedExercise?.id === exercise.id
                      ? "border-[#B72A05] bg-[#FFF4CF]"
                      : "border-[#EFE3D2] bg-[#FFFDF8] hover:border-[#FFD93D]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-bold capitalize text-[#1E1E1E]">
                        {exercise.name}
                      </h3>
                      <p className="mt-2 text-sm capitalize text-[#6F604D]">
                        {exercise.equipment || "body weight"}
                      </p>
                    </div>
                    <PlayCircle className="h-6 w-6 shrink-0 text-[#B72A05]" />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-[#6B4F00]">
                      {exercise.muscle}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-[#B72A05]">
                      {exercise.targetMuscle}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#EFE3D2] bg-white p-4 shadow-sm">
            {!selectedExercise ? (
              <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl bg-[#FFF8EF] p-8 text-center">
                <Target className="h-12 w-12 text-[#B72A05]" />
                <h2 className="mt-4 text-xl font-bold text-[#1E1E1E]">
                  Exercise details
                </h2>
                <p className="mt-2 text-[#6F604D]">
                  Select any result to open instructions and video guidance.
                </p>
              </div>
            ) : (
              <div>
                <div className="overflow-hidden rounded-2xl bg-[#111111]">
                  {videoLoading && (
                    <div className="flex aspect-video items-center justify-center text-white">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  )}

                  {!videoLoading && video?.videoId && (
                    <iframe
                      className="aspect-video w-full"
                      src={`https://www.youtube.com/embed/${video.videoId}`}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  )}

                  {!videoLoading && !video?.videoId && (
                    <div className="flex aspect-video items-center justify-center p-6 text-center text-white">
                      {videoError || "Video will appear here after selection."}
                    </div>
                  )}
                </div>

                <h2 className="mt-5 text-2xl font-bold capitalize text-[#1E1E1E]">
                  {selectedExercise.name}
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Detail label="Muscle" value={selectedExercise.muscle} />
                  <Detail label="Target" value={selectedExercise.targetMuscle} />
                  <Detail label="Equipment" value={selectedExercise.equipment} />
                  <Detail label="Difficulty" value={selectedExercise.difficulty || "Not listed"} />
                </div>

                {selectedExercise.description && (
                  <p className="mt-5 rounded-2xl bg-[#FFF8EF] p-4 text-[#3A2A1A]">
                    {selectedExercise.description}
                  </p>
                )}

                {selectedExercise.secondaryMuscles?.length > 0 && (
                  <div className="mt-5">
                    <h3 className="font-bold text-[#1E1E1E]">Secondary muscles</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedExercise.secondaryMuscles.map((muscle) => (
                        <span
                          key={muscle}
                          className="rounded-full bg-[#FFF4CF] px-3 py-1 text-sm font-semibold capitalize text-[#6B4F00]"
                        >
                          {muscle}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5">
                  <h3 className="font-bold text-[#1E1E1E]">Instructions</h3>
                  {instructions.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-[#FFF8EF] p-4 text-[#6F604D]">
                      No instructions available for this exercise.
                    </p>
                  ) : (
                    <ol className="mt-3 space-y-3">
                      {instructions.map((step, index) => (
                        <li
                          key={`${selectedExercise.id}-${index}`}
                          className="rounded-xl bg-[#FFF8EF] p-4 text-sm leading-6 text-[#3A2A1A]"
                        >
                          <span className="mr-2 font-bold text-[#B72A05]">
                            {index + 1}.
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-[#FFF8EF] p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#8A7357]">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold capitalize text-[#1E1E1E]">
        {value || "Not listed"}
      </p>
    </div>
  );
}
