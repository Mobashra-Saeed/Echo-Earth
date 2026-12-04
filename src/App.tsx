import { Routes, Route } from "react-router-dom";
import { AppProvider } from "./store";
import Header from "./components/Header";
import HomeScreen from "./screens/HomeScreen";
import ScenarioSelectScreen from "./screens/ScenarioSelectScreen";
import CompareScreen from "./screens/CompareScreen";
import ChatScreen from "./screens/ChatScreen";
import NotFoundScreen from "./screens/NotFoundScreen";

function AppContent() {
  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <div className="mesh-bg" />
      <Header />
      <main className="relative z-10">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/select" element={<ScenarioSelectScreen />} />
          <Route path="/compare" element={<CompareScreen />} />
          <Route path="/chat" element={<ChatScreen />} />
          {/* Wildcard catch-all — renders the custom 404 for any unknown path */}
          <Route path="*" element={<NotFoundScreen />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}