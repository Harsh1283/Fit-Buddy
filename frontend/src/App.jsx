import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppRoutes from "./routes/AppRoutes";
import { checkAuthStatus } from "./redux/slices/authSlice";
import FloatingChatWidget from "./components/chat/FloatingChatWidget";

function App() {
  const dispatch = useDispatch();
  const { initialLoad } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuthStatus());
  }, [dispatch]);

  if (initialLoad) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <AppRoutes />
      <FloatingChatWidget />
    </>
  );
}

export default App;
