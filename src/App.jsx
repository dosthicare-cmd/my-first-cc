import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from './store/AppContext';
import Welcome from './pages/Welcome';
import Onboarding from './pages/Onboarding';
import Feed from './pages/Feed';
import Compose from './pages/Compose';
import PostDetail from './pages/PostDetail';
import MyFollowers from './pages/MyFollowers';
import Me from './pages/Me';
import EditProfile from './pages/EditProfile';
import LlmSettings from './pages/LlmSettings';

function RequireAuth({ children }) {
  const { loggedIn } = useApp();
  if (!loggedIn) return <Navigate to="/" replace />;
  return children;
}

function RequireOnboarding({ children }) {
  const { onboardingDone } = useApp();
  if (!onboardingDone) return <Navigate to="/onboarding" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />
      <Route
        path="/feed"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <Feed />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route
        path="/compose"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <Compose />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route
        path="/post/:postId"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <PostDetail />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route
        path="/fans"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <MyFollowers />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route
        path="/profile/edit"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <EditProfile />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route
        path="/settings/llm"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <LlmSettings />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route
        path="/me"
        element={
          <RequireAuth>
            <RequireOnboarding>
              <Me />
            </RequireOnboarding>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
