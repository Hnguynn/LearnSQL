import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { api } from './api';
import type { DashboardData, UserProfile } from './types';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { DailyLearningPage } from './pages/DailyLearningPage';
import { KnowledgeBasePage } from './pages/KnowledgeBasePage';
import { PracticePage } from './pages/PracticePage';
import { ReviewPage } from './pages/ReviewPage';
import { StatsPage } from './pages/StatsPage';
import { SettingsPage } from './pages/SettingsPage';

const DEFAULT_PROFILE: UserProfile = {
  id: 1,
  display_name: 'Học viên SQL',
  theme: 'dark',
  daily_goal_lessons: 2,
  daily_goal_questions: 2,
};

export function App() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [currentStreak, setCurrentStreak] = useState(0);

  const syncThemeClass = (theme: 'dark' | 'light') => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const refreshMeta = useCallback(() => {
    api
      .get<DashboardData>('/dashboard')
      .then((res) => {
        setProfile(res.profile);
        setCurrentStreak(res.metrics.current_streak);
        syncThemeClass(res.profile.theme);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    syncThemeClass('dark');
    refreshMeta();
  }, [refreshMeta]);

  const handleToggleTheme = async () => {
    const nextTheme: 'dark' | 'light' = profile.theme === 'dark' ? 'light' : 'dark';
    setProfile((p) => ({ ...p, theme: nextTheme }));
    syncThemeClass(nextTheme);
    try {
      const res = await api.patch<{ profile: UserProfile }>('/settings', { theme: nextTheme });
      setProfile(res.profile);
    } catch {
      // ignore local failure
    }
  };

  const handleProfileUpdated = (p: UserProfile) => {
    setProfile(p);
    syncThemeClass(p.theme);
  };

  const handleDashboardRefresh = useCallback((d: DashboardData) => {
    setProfile(d.profile);
    setCurrentStreak(d.metrics.current_streak);
    syncThemeClass(d.profile.theme);
  }, []);

  return (
    <BrowserRouter>
      <Layout
        theme={profile.theme}
        onToggleTheme={handleToggleTheme}
        displayName={profile.display_name}
        currentStreak={currentStreak}
      >
        <Routes>
          <Route path="/" element={<DashboardPage onDataRefresh={handleDashboardRefresh} />} />
          <Route
            path="/daily"
            element={<DailyLearningPage theme={profile.theme} onProgressUpdated={refreshMeta} />}
          />
          <Route path="/knowledge" element={<KnowledgeBasePage />} />
          <Route path="/practice" element={<PracticePage theme={profile.theme} />} />
          <Route path="/review" element={<ReviewPage theme={profile.theme} />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route
            path="/settings"
            element={<SettingsPage profile={profile} onProfileUpdated={handleProfileUpdated} />}
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
export default App;
