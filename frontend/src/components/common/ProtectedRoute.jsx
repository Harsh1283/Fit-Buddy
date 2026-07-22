import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, initialLoad } = useSelector((state) => state.auth);

  if (initialLoad) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFDF5] text-[#B72A05]">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
