import { useEffect, useMemo, useState } from "react";
import { FaSearch, FaUserCircle, FaUserPlus } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBuddyMatches,
  sendConnectionRequest,
} from "../../redux/slices/buddySlice";

export default function FindConnectPanel() {
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");

  const { matches, isLoading, requestLoadingId, error, requestError } =
    useSelector((state) => state.buddy);

  useEffect(() => {
    dispatch(fetchBuddyMatches());
  }, [dispatch]);

  const filteredMatches = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return matches;
    }

    return matches.filter((person) => {
      const searchable = [
        person.username,
        person.name,
        person.city,
        person.goal,
        person.gymName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [matches, search]);

  return (
    <section className="flex max-h-[31rem] flex-col rounded-2xl bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
      <div className="mb-8 flex items-center gap-3">
        <FaUserPlus className="h-6 w-6 text-[#B72A05]" />
        <h2 className="text-2xl font-bold text-[#1E1E1E]">Find & Connect</h2>
      </div>

      <div className="relative mb-8">
        <FaSearch className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#3A2A1A]" />

        <input
          type="text"
          placeholder="Find friends or trainers"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-14 w-full rounded-xl border border-[#CDBB9D] bg-[#FFF8EF] pl-12 pr-4 text-[#1E1E1E] outline-none focus:ring-2 focus:ring-[#FFD93D]"
        />
      </div>

      <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#1E1E1E]">
        Suggested For You
      </h3>

      {isLoading && <p className="text-[#5E4A33]">Finding matches...</p>}

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      {requestError && (
        <p className="mb-4 text-sm font-medium text-red-600">{requestError}</p>
      )}

      {!isLoading && filteredMatches.length === 0 && (
        <div className="rounded-xl bg-[#FFF8EF] p-5 text-sm text-[#5E4A33]">
          No buddy matches found yet.
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-2">
        {filteredMatches.map((person) => (
          <div
            key={person._id}
            className="flex items-center justify-between gap-4"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFF4CF]">
                <FaUserCircle className="h-7 w-7 text-[#6B4F00]" />
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold text-[#1E1E1E]">
                  {person.username || person.name || "FitBuddy user"}
                </p>
                <p className="truncate text-sm capitalize text-[#3A2A1A]">
                  {person.goal || person.city || "Workout buddy"}
                </p>
                {typeof person.matchScore === "number" && (
                  <p className="text-xs font-semibold text-[#6B4F00]">
                    {person.matchScore}% match
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={requestLoadingId === person._id}
              onClick={() => dispatch(sendConnectionRequest(person._id))}
              className="shrink-0 rounded-lg bg-[#FF6B35] px-4 py-2 text-sm font-semibold text-[#1E1E1E] transition hover:bg-[#ff7d4d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {requestLoadingId === person._id ? "Sending" : "Connect"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
