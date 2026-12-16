import { Fragment, type ReactNode } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { RoleRoute } from './components/RoleRoute'
import { AdminLayout } from './components/AdminLayout'
import { ShelterLayout } from './components/ShelterLayout'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { ProfilePage } from './pages/ProfilePage'
import { PetsPage } from './pages/PetsPage'
import { LostPetsPage } from './pages/LostPetsPage'
import { PublicPetPage } from './pages/PublicPetPage'
import { DueVaccinationsPage } from './pages/DueVaccinationsPage'
import { RemindersPage } from './pages/RemindersPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { PetFormPage } from './pages/pets/PetFormPage'
import { PetDetailPage } from './pages/pets/PetDetailPage'
import { PetVaccinationsPage } from './pages/pets/PetVaccinationsPage'
import { MarketplacePage } from './pages/marketplace/MarketplacePage'
import { MarketplaceListingPage } from './pages/marketplace/MarketplaceListingPage'
import { MarketplaceFormPage } from './pages/marketplace/MarketplaceFormPage'
import { MyMarketplacePage } from './pages/marketplace/MyMarketplacePage'
import { AdoptionsPage } from './pages/adoptions/AdoptionsPage'
import { AdoptionDetailPage } from './pages/adoptions/AdoptionDetailPage'
import { MyApplicationsPage } from './pages/adoptions/MyApplicationsPage'
import { SheltersPage } from './pages/shelters/SheltersPage'
import { ShelterPublicPage } from './pages/shelters/ShelterPublicPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ForbiddenPage } from './pages/ForbiddenPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminSheltersPage } from './pages/admin/AdminSheltersPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { AdminMarketplacePage } from './pages/admin/AdminMarketplacePage'
import { AdminTransfersPage } from './pages/admin/AdminTransfersPage'
import { AdminRemindersPage } from './pages/admin/AdminRemindersPage'
import { AdminAuditLogPage } from './pages/admin/AdminAuditLogPage'
import { ShelterDashboardPage } from './pages/shelter/ShelterDashboardPage'
import { ShelterProfilePage } from './pages/shelter/ShelterProfilePage'
import { ShelterListingsPage } from './pages/shelter/ShelterListingsPage'
import { ShelterListingApplicationsPage } from './pages/shelter/ShelterListingApplicationsPage'

/**
 * Remounts the tree when the language changes. Most text comes from
 * `useTranslation`, which re-renders on its own, but a few helpers read i18n
 * outside React (pet labels, date and currency formatting). Keying on the
 * language keeps those correct without threading a hook through every page.
 */
function LocaleBoundary({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation()
  // A keyed Fragment remounts without adding a DOM node that would break the
  // page's flex column.
  return <Fragment key={i18n.resolvedLanguage ?? 'ka'}>{children}</Fragment>
}

export default function App() {
  return (
    <LocaleBoundary>
      <AppRoutes />
    </LocaleBoundary>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="forbidden" element={<ForbiddenPage />} />
        <Route path="marketplace" element={<MarketplacePage />} />
        <Route path="marketplace/:id" element={<MarketplaceListingPage />} />
        <Route path="adoptions" element={<AdoptionsPage />} />
        <Route path="adoptions/:id" element={<AdoptionDetailPage />} />
        <Route path="shelters" element={<SheltersPage />} />
        <Route path="shelters/:id" element={<ShelterPublicPage />} />
        <Route path="lost" element={<LostPetsPage />} />
        <Route path="p/:token" element={<PublicPetPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="pets" element={<PetsPage />} />
          <Route path="pets/new" element={<PetFormPage />} />
          <Route path="pets/:id" element={<PetDetailPage />} />
          <Route path="pets/:id/edit" element={<PetFormPage />} />
          <Route path="pets/:id/vaccinations" element={<PetVaccinationsPage />} />
          <Route path="vaccinations/due" element={<DueVaccinationsPage />} />
          <Route path="reminders" element={<RemindersPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="marketplace/new" element={<MarketplaceFormPage />} />
          <Route path="marketplace/my" element={<MyMarketplacePage />} />
          <Route path="marketplace/:id/edit" element={<MarketplaceFormPage />} />
          <Route path="adoptions/applications" element={<MyApplicationsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<RoleRoute roles={['Admin']} />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="shelters" element={<AdminSheltersPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="marketplace" element={<AdminMarketplacePage />} />
          <Route path="transfers" element={<AdminTransfersPage />} />
          <Route path="reminders" element={<AdminRemindersPage />} />
          <Route path="audit-log" element={<AdminAuditLogPage />} />
        </Route>
      </Route>

      <Route element={<RoleRoute roles={['Shelter']} />}>
        <Route path="shelter" element={<ShelterLayout />}>
          <Route index element={<ShelterDashboardPage />} />
          <Route path="profile" element={<ShelterProfilePage />} />
          <Route path="listings" element={<ShelterListingsPage />} />
          <Route
            path="listings/:id/applications"
            element={<ShelterListingApplicationsPage />}
          />
        </Route>
      </Route>
    </Routes>
  )
}
