// import { Routes, Route, Navigate } from "react-router-dom";
// import { useSelector } from "react-redux";

// import Login from "../pages/Auth/Login";
// import Signup from "../pages/Auth/Signup";
// import Dashboard from "../pages/Dashboard";

// function ProtectedRoute({ children }) {
//   const { isAuthenticated } = useSelector((state) => state.auth);

//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />;
//   }

//   return children;
// }

// function PublicRoute({ children }) {
//   const { isAuthenticated } = useSelector((state) => state.auth);

//   if (isAuthenticated) {
//     return <Navigate to="/dashboard" replace />;
//   }

//   return children;
// }

// export default function AppRoutes() {
//   return (
//     <Routes>
//       <Route path="/" element={<Navigate to="/dashboard" replace />} />

//       <Route path="/login" element={
//           <PublicRoute>
//             <Login />
//           </PublicRoute>
//         }
//       />

//       <Route
//         path="/signup"
//         element={
//           <PublicRoute>
//             <Signup />
//           </PublicRoute>
//         }
//       />

//       <Route
//         path="/dashboard"
//         element={
//           <ProtectedRoute>
//             <Dashboard />
//           </ProtectedRoute>
//         }
//       />

//       <Route path="*" element={<Navigate to="/dashboard" replace />} />
//     </Routes>
//   );
// }
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Auth/Login";
import Signup from "../pages/Auth/Signup";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import ChatScreen from "../pages/Chat/ChatScreen";
import ExerciseExplorer from "../pages/Exercise/ExerciseExplorer";
import Progress from "../pages/Progress";
import ProtectedRoute from "../components/common/ProtectedRoute";

const protectedPage = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route path="/dashboard" element={protectedPage(<Dashboard />)} />

      <Route path="/profile" element={protectedPage(<Profile />)} />

      <Route path="/chat" element={protectedPage(<ChatScreen />)} />

      <Route path="/exercises" element={protectedPage(<ExerciseExplorer />)} />

      <Route path="/progress" element={protectedPage(<Progress />)} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
