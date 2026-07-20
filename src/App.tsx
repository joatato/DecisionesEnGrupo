import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { useUser } from "./hooks/useUser";
import Onboarding from "./pages/Onboarding";
import Home from "./pages/Home";
import Group from "./pages/Group";
import ProposalView from "./pages/ProposalView";
import LiveRoom from "./pages/LiveRoom";

export default function App() {
  const { user, setUser } = useUser();

  if (!user) {
    return <Onboarding onDone={setUser} />;
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/group/:code" element={<Group user={user} />} />
        <Route path="/group/:code/live" element={<LiveRoom user={user} />} />
        <Route path="/group/:code/p/:propId" element={<ProposalView user={user} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
