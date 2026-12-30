import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext.js';
import { AppShell } from './components/AppShell.js';
import { AuthModal } from './components/AuthModal.js';
import { ProfileOnboardingModal } from './components/ProfileOnboardingModal.js';
import { PlatformWalkthrough } from './components/PlatformWalkthrough.js';
import { NewSessionModal } from './components/NewSessionModal.js';
import { LandingPage } from './pages/LandingPage.js';
import { LegalPage } from './pages/LegalPage.js';
import { CommunityPage } from './pages/CommunityPage.js';
import { VibeBarPage } from './pages/VibeBarPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { StudioPage } from './pages/StudioPage.js';
import { CraftLabPage } from './pages/CraftLabPage.js';
import { DiscoveryFeedPage } from './pages/DiscoveryFeedPage.js';
import { SessionRoomPage } from './pages/SessionRoomPage.js';
import { ProfilePage } from './pages/ProfilePage.js';
import { ArcadePage } from './pages/ArcadePage.js';
import { FriendsPage } from './pages/FriendsPage.js';
import { HackathonPage } from './pages/HackathonPage.js';
import { IdeasPage } from './pages/IdeasPage.js';

function AppRoutes() {
  const { isGuest, loading } = useAuth();
  const [newSessionOpen, setNewSessionOpen] = useState(false);
  const [vibeXp, setVibeXp] = useState(120);

  const awardXp = (delta: number) => setVibeXp((prev) => prev + delta);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060806] text-sm text-[#8ce619]">
        Loading VibeRoom...
      </div>
    );
  }

  // Strict sign-in gate: unauthenticated visitors see the Landing Page & Legal/Policy pages only
  if (isGuest) {
    return (
      <>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/terms" element={<LegalPage slug="terms" />} />
          <Route path="/privacy" element={<LegalPage slug="privacy" />} />
          <Route path="/cookies" element={<LegalPage slug="cookies" />} />
          <Route path="/acceptable-use" element={<LegalPage slug="acceptable-use" />} />
          <Route path="/security-policy" element={<LegalPage slug="security-policy" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AuthModal />
        <ProfileOnboardingModal />
      </>
    );
  }

  return (
    <AppShell onNewSession={() => setNewSessionOpen(true)} vibeXp={vibeXp}>
      <Routes>
        <Route path="/" element={<CommunityPage onAwardXp={awardXp} />} />
        <Route path="/home" element={<CommunityPage onAwardXp={awardXp} />} />
        <Route path="/community" element={<CommunityPage onAwardXp={awardXp} />} />
        <Route path="/vibe-bar" element={<VibeBarPage onAwardXp={awardXp} />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/vibe-hour" element={<Navigate to="/vibe-bar" replace />} />
        <Route path="/match" element={<Navigate to="/vibe-bar" replace />} />
        <Route path="/arcade" element={<ArcadePage onAwardXp={awardXp} />} />
        <Route path="/ideas" element={<IdeasPage onAwardXp={awardXp} />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/hackathon" element={<HackathonPage onAwardXp={awardXp} />} />
        <Route path="/studio" element={<StudioPage onAwardXp={awardXp} />} />
        <Route path="/craft" element={<CraftLabPage vibeXp={vibeXp} onAwardXp={awardXp} />} />
        <Route path="/discover" element={<DiscoveryFeedPage />} />
        <Route path="/s/:slug" element={<SessionRoomPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/u/:username" element={<ProfilePage />} />
        <Route path="/terms" element={<LegalPage slug="terms" />} />
        <Route path="/privacy" element={<LegalPage slug="privacy" />} />
        <Route path="/cookies" element={<LegalPage slug="cookies" />} />
        <Route path="/acceptable-use" element={<LegalPage slug="acceptable-use" />} />
        <Route path="/security-policy" element={<LegalPage slug="security-policy" />} />
      </Routes>
      <AuthModal />
      <ProfileOnboardingModal />
      <PlatformWalkthrough />
      <NewSessionModal open={newSessionOpen} onClose={() => setNewSessionOpen(false)} />
    </AppShell>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;
