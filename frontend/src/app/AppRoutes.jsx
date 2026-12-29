import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ROUTES, LEGACY_ROUTE_REDIRECTS } from '../config/routes.config';
import ProtectedRoute from './ProtectedRoute';
import ErrorBoundary from './ErrorBoundary';
import PageLoader from '../components/feedback/PageLoader';

// Dynamic route-level code splitting using React.lazy
const HoroscopeCalculatorPage = lazy(() => import('../features/horoscope/pages/HoroscopeCalculatorPage'));
const HoroscopeViewAnalyzePage = lazy(() => import('../features/horoscope/pages/HoroscopeViewAnalyzePage'));
const KadikaraPrasannamPage = lazy(() => import('../features/prasannam/pages/KadikaraPrasannamPage'));
const JamakolPrasannamPage = lazy(() => import('../features/prasannam/pages/JamakolPrasannamPage'));
const KPHoraryPage = lazy(() => import('../features/kp-astrology/pages/KPHoraryPage'));
const RasisPage = lazy(() => import('../features/zodiac-planets/pages/RasisPage'));
const NakshatrasPage = lazy(() => import('../features/zodiac-planets/pages/NakshatrasPage'));
const NakshatraPadasPage = lazy(() => import('../features/zodiac-planets/pages/NakshatraPadasPage'));
const PlanetsPage = lazy(() => import('../features/zodiac-planets/pages/PlanetsPage'));
const PlanetDignitiesPage = lazy(() => import('../features/zodiac-planets/pages/PlanetDignitiesPage'));
const KalachakramPage = lazy(() => import('../features/zodiac-planets/pages/KalachakramPage'));
const PushkaraNavamsamPage = lazy(() => import('../features/zodiac-planets/pages/PushkaraNavamsamPage'));
const TharaPalanPage = lazy(() => import('../features/zodiac-planets/pages/TharaPalanPage'));
const DailyPanchangamPage = lazy(() => import('../features/panchangam/pages/DailyPanchangamPage'));
const TithisPage = lazy(() => import('../features/panchangam/pages/TithisPage'));
const YogasPage = lazy(() => import('../features/panchangam/pages/YogasPage'));
const KaranasPage = lazy(() => import('../features/panchangam/pages/KaranasPage'));
const TamilCalendarPage = lazy(() => import('../features/panchangam/pages/TamilCalendarPage'));
const AdminPage = lazy(() => import('../features/admin/pages/AdminPage'));
const AdminLoginPage = lazy(() => import('../features/auth/pages/AdminLoginPage'));
const UserLoginPage = lazy(() => import('../features/auth/pages/UserLoginPage'));
const MyAccountPage = lazy(() => import('../features/account/pages/MyAccountPage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

// Backward compatibility dynamic redirect for /saved/:id and /saved-horoscopes/:id
function LegacySavedDetailRedirect() {
  const { id } = useParams();
  if (!id || id === ':id') {
    return <Navigate to={ROUTES.ACCOUNT} replace />;
  }
  return <Navigate to={ROUTES.HOROSCOPE.viewAnalyzePath(id)} replace />;
}

export default function AppRoutes() {
  return (
    <ErrorBoundary name="RouteLevelBoundary">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* =========================================================================
              1. MAIN HOROSCOPE & KUNDLI CALCULATOR & VIEW ANALYZE
              ========================================================================= */}
          <Route path={ROUTES.HOME} element={<HoroscopeCalculatorPage />} />
          <Route path={ROUTES.HOROSCOPE.VIEW_ANALYZE} element={<HoroscopeViewAnalyzePage />} />
          <Route path="/horoscope-view-analyze" element={<Navigate to={ROUTES.ACCOUNT} replace />} />

          {/* Legacy Saved Horoscopes URLs -> redirect directly */}
          <Route path="/saved-horoscopes" element={<Navigate to={`${ROUTES.ACCOUNT}?tab=horoscopes`} replace />} />
          <Route path="/saved-horoscopes/:id" element={<LegacySavedDetailRedirect />} />
          <Route path="/saved" element={<Navigate to={`${ROUTES.ACCOUNT}?tab=horoscopes`} replace />} />
          <Route path="/saved/:id" element={<LegacySavedDetailRedirect />} />

          {/* =========================================================================
              2. HORARY PRASANNAM
              ========================================================================= */}
          <Route path={ROUTES.PRASANNAM.KADIKARA} element={<KadikaraPrasannamPage />} />
          <Route path={ROUTES.PRASANNAM.JAMAKKOL} element={<JamakolPrasannamPage />} />

          {/* =========================================================================
              3. ZODIAC SIGNS & PLANETARY EPHEMERIS
              ========================================================================= */}
          <Route path={ROUTES.ZODIAC.RASIS} element={<RasisPage />} />
          <Route path={ROUTES.ZODIAC.NAKSHATRAS} element={<NakshatrasPage />} />
          <Route path={ROUTES.ZODIAC.NAKSHATRA_PADAS} element={<NakshatraPadasPage />} />
          <Route path={ROUTES.ZODIAC.PLANETS} element={<PlanetsPage />} />
          <Route path={ROUTES.ZODIAC.PLANET_DIGNITIES} element={<PlanetDignitiesPage />} />
          <Route path={ROUTES.ZODIAC.KALACHAKRAM} element={<KalachakramPage />} />
          <Route path={ROUTES.ZODIAC.PUSHKARA_NAVAMSA} element={<PushkaraNavamsamPage />} />
          <Route path="/pushkara-navamsam-padam-list" element={<PushkaraNavamsamPage />} />
          <Route path="/zodiac/pushkara-navamsam-padam-list" element={<PushkaraNavamsamPage />} />
          <Route path="/pushkara-navamsam" element={<Navigate to={ROUTES.ZODIAC.PUSHKARA_NAVAMSA} replace />} />
          <Route path="/pushkara-navamsa" element={<Navigate to={ROUTES.ZODIAC.PUSHKARA_NAVAMSA} replace />} />
          <Route path="/pushkara-navamsa-padam-list" element={<Navigate to={ROUTES.ZODIAC.PUSHKARA_NAVAMSA} replace />} />

          {/* 3b. 27 Nakshatra Thara Palan (Navatara Chakra) */}
          <Route path={ROUTES.ZODIAC.THARA_PALAN} element={<TharaPalanPage />} />
          <Route path="/thara-palan" element={<TharaPalanPage />} />
          <Route path="/zodiac/thara-palan" element={<TharaPalanPage />} />
          <Route path="/thara-palan-list" element={<Navigate to={ROUTES.ZODIAC.THARA_PALAN} replace />} />
          <Route path="/tara-balam" element={<Navigate to={ROUTES.ZODIAC.THARA_PALAN} replace />} />
          <Route path="/navatara" element={<Navigate to={ROUTES.ZODIAC.THARA_PALAN} replace />} />

          {/* =========================================================================
              4. KRISHNAMURTI PADDHATI (KP) ASTROLOGY
              ========================================================================= */}
          <Route path={ROUTES.KP_ASTROLOGY.HORARY} element={<KPHoraryPage />} />

          {/* =========================================================================
              5. VEDIC PANCHANGAM ALMANAC
              ========================================================================= */}
          <Route path={ROUTES.PANCHANGAM.DAILY} element={<DailyPanchangamPage />} />
          <Route path="/daily-panchangam" element={<DailyPanchangamPage />} />
          <Route path="/panchangam/daily" element={<Navigate to={ROUTES.PANCHANGAM.DAILY} replace />} />
          <Route path="/panchangam/daily-panchangam" element={<Navigate to={ROUTES.PANCHANGAM.DAILY} replace />} />
          <Route path={ROUTES.PANCHANGAM.TITHIS} element={<TithisPage />} />
          <Route path={ROUTES.PANCHANGAM.YOGAS} element={<YogasPage />} />
          <Route path={ROUTES.PANCHANGAM.KARANAS} element={<KaranasPage />} />
          <Route path={ROUTES.PANCHANGAM.TAMIL_CALENDAR} element={<TamilCalendarPage />} />

          {/* =========================================================================
              6. USER AUTHENTICATION & MY ACCOUNT
              ========================================================================= */}
          <Route path={ROUTES.AUTH.LOGIN} element={<UserLoginPage />} />
          <Route path="/register" element={<Navigate to="/login?mode=register" replace />} />
          <Route
            path={ROUTES.ACCOUNT}
            element={
              <ProtectedRoute>
                <MyAccountPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================================================
              7. GENERAL & INFORMATIONAL PAGES
              ========================================================================= */}
          <Route path={ROUTES.ABOUT} element={<AboutPage />} />

          {/* =========================================================================
              7. ADMIN MANAGEMENT PANEL & AUTHENTICATION
              ========================================================================= */}
          <Route path={ROUTES.ADMIN.LOGIN} element={<AdminLoginPage />} />
          <Route
            path={ROUTES.ADMIN.DASHBOARD}
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN.TABLE}
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'admin']}>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================================================
              8. BACKWARD-COMPATIBLE ROUTE REDIRECTS (Zero breaking changes)
              ========================================================================= */}
          {LEGACY_ROUTE_REDIRECTS.map((rule) => (
            <Route
              key={rule.from}
              path={rule.from}
              element={<Navigate to={rule.to} replace />}
            />
          ))}

          {/* =========================================================================
              8. 404 NOT FOUND FALLBACK
              ========================================================================= */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
