// Top-level route table.
//
// - "/"                     landing page, inside <MainLayout> (top bar visible).
// - "/preview-characters"   public sample-character carousel + example sheet —
//   "/preview-characters/:id" not gated behind auth, and not real API data.
// - "/dashboard"            protected: only reachable when logged in.
// - "/create"               protected: the character-creation wizard.
// - "/characters/:id"       protected: a saved character's real sheet.
// - "/characters/:id/edit"  protected: edit a saved character (current hit points).
// - "/settings"             protected: account settings (profile, deletion).
// - "/login", "/signup"     guest-only: redirect away if already logged in.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';
import ProtectedRoute from './components/routing/ProtectedRoute';
import GuestRoute from './components/routing/GuestRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import CreateCharacterPage from './pages/CreateCharacterPage';
import CharacterSheetPage from './pages/CharacterSheetPage';
import EditCharacterPage from './pages/EditCharacterPage';
import PreviewCharactersPage from './pages/PreviewCharactersPage';
import PreviewCharacterSheetPage from './pages/PreviewCharacterSheetPage';
import SettingsPage from './pages/SettingsPage';
import RulesPage from './pages/RulesPage';

/**
 * Root component: wraps the app in the auth, theme and language providers and declares every route.
 *
 * @returns {JSX.Element} The router with all public, protected and guest-only routes.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <LanguageProvider>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<LandingPage />} />

                {/* Public hype content — not gated behind auth, and not real
                    API data (see src/data/sampleCharacters.js). */}
                <Route path="/preview-characters" element={<PreviewCharactersPage />} />
                <Route path="/preview-characters/:id" element={<PreviewCharacterSheetPage />} />
                <Route path="/rules" element={<RulesPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/create" element={<CreateCharacterPage />} />
                  <Route path="/characters/:id" element={<CharacterSheetPage />} />
                  <Route path="/characters/:id/edit" element={<EditCharacterPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
              </Route>

              <Route element={<AuthLayout />}>
                <Route element={<GuestRoute />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                </Route>
              </Route>

              {/* Unknown paths fall back to the landing page. */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </LanguageProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
