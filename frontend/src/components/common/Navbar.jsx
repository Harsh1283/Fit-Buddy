import { Dumbbell, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import {
  fetchMyBuddies,
  fetchPendingRequests,
  respondToBuddyRequest,
} from "../../redux/slices/buddySlice";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const {
    pendingRequests,
    pendingLoading,
    pendingError,
    responseLoadingId,
    responseError,
  } = useSelector((state) => state.buddy);

  useEffect(() => {
    dispatch(fetchPendingRequests());

    const intervalId = setInterval(() => {
      dispatch(fetchPendingRequests());
    }, 15000);

    return () => clearInterval(intervalId);
  }, [dispatch]);

  const handleResponse = async (buddyId, status) => {
    const result = await dispatch(respondToBuddyRequest({ buddyId, status }));

    if (respondToBuddyRequest.fulfilled.match(result) && status === "accepted") {
      dispatch(fetchMyBuddies());
    }
  };

  return (
    <header className="flex h-20 items-center justify-between border-b border-[#EFE3D2] bg-[#FFF8EF] px-6">
      <div className="flex items-center gap-3">
        <Dumbbell className="h-8 w-8 text-[#B72A05]" />
        <span className="text-2xl font-bold text-[#B72A05]">
          FitBuddy
        </span>
      </div>

      <nav className="hidden items-center gap-10 text-lg md:flex">
        <NavItem to="/dashboard">Home</NavItem>
        <NavItem to="/exercises">Exercises</NavItem>
        <NavItem to="/progress">Progress</NavItem>
        <NavItem to="/profile">Profile</NavItem>
      </nav>

      <div className="flex items-center gap-5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsNotificationsOpen((current) => !current)}
            className="relative rounded-full p-2 transition hover:bg-[#FFF4CF]"
            aria-label="Open notifications"
          >
            <Bell className="h-6 w-6 text-[#1E1E1E]" />
            {pendingRequests.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B72A05] px-1 text-xs font-bold text-white">
                {pendingRequests.length}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-96 overflow-hidden rounded-2xl bg-white shadow-[0_18px_50px_rgb(0,0,0,0.18)]">
              <div className="border-b border-[#EFE3D2] px-5 py-4">
                <h2 className="text-lg font-bold text-[#1E1E1E]">
                  Buddy Requests
                </h2>
                <p className="text-sm text-[#6F604D]">
                  Accept or reject new connection requests.
                </p>
              </div>

              <div className="max-h-96 overflow-y-auto p-4">
                {pendingLoading && (
                  <p className="rounded-xl bg-[#FFF8EF] p-4 text-sm text-[#6F604D]">
                    Checking requests...
                  </p>
                )}

                {pendingError && (
                  <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {pendingError}
                  </p>
                )}

                {responseError && (
                  <p className="mb-3 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {responseError}
                  </p>
                )}

                {!pendingLoading && pendingRequests.length === 0 && (
                  <p className="rounded-xl bg-[#FFF8EF] p-4 text-sm text-[#6F604D]">
                    No new buddy requests.
                  </p>
                )}

                <div className="space-y-3">
                  {pendingRequests.map((request) => {
                    const requester = request.requester || {};

                    return (
                      <div
                        key={request._id}
                        className="rounded-xl bg-[#FFF8EF] p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFD93D] font-bold text-[#B72A05]">
                            {requester.username?.charAt(0)?.toUpperCase() ||
                              "U"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold capitalize text-[#1E1E1E]">
                              {requester.username || "FitBuddy user"}
                            </p>
                            <p className="truncate text-sm capitalize text-[#6F604D]">
                              {requester.city || "No city"} -{" "}
                              {requester.goal || "Workout buddy"}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            disabled={responseLoadingId === request._id}
                            onClick={() =>
                              handleResponse(request._id, "rejected")
                            }
                            className="h-10 rounded-xl bg-white text-sm font-semibold text-[#6F604D] transition hover:bg-[#EFE7D8] disabled:opacity-60"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={responseLoadingId === request._id}
                            onClick={() =>
                              handleResponse(request._id, "accepted")
                            }
                            className="h-10 rounded-xl bg-[#B72A05] text-sm font-semibold text-white transition hover:bg-[#9f2405] disabled:opacity-60"
                          >
                            {responseLoadingId === request._id
                              ? "Saving..."
                              : "Accept"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFD93D] font-bold text-[#B72A05] transition hover:scale-105 hover:bg-[#ffcf24] focus:outline-none focus:ring-2 focus:ring-[#B72A05] focus:ring-offset-2"
          aria-label="Open profile"
          title="Open profile"
        >
          {user?.username?.charAt(0)?.toUpperCase() || "U"}
        </button>
      </div>
    </header>
  );
}

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        isActive ? "font-semibold text-[#7A5A00]" : "text-[#1E1E1E]"
      }
    >
      {children}
    </NavLink>
  );
}
