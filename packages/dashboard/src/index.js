export { DashboardProvider, useDashboard, useComponentDefaults } from './DashboardProvider.js';
export { AdminChromeProvider, useAdminChrome, AdminHeaderStatus } from './AdminChromeContext.js';
export { SearchProvider, useSearch } from './SearchContext.js';

export { default as AdminPageLayout } from './AdminPageLayout.js';
export { default as AdminPageHero } from './AdminPageHero.js';
export { default as AdminSummaryCards } from './AdminSummaryCards.js';
export { default as StatCard } from './StatCard.js';
export { default as MiniChart } from './MiniChart.js';
export { default as AdminFloatingToolbar } from './AdminFloatingToolbar.js';
export { default as AdminToolbarSearch } from './AdminToolbarSearch.js';
export { default as AdminToolbarFilters, countActiveFilters } from './AdminToolbarFilters.js';
export { countActiveFilterLists } from './BoldToolbar.js';
export { SidePanelNav, SidePanelAside, SidePanelMobileBar } from './AdminSidePanel.js';
export { default as AdminListPanel } from './AdminListPanel.js';
export { default as AdminRecordTable, useRowSelection, columnsThatFit } from './AdminRecordTable.js';
export { default as AdminSectionCard } from './AdminSectionCard.js';
export { default as CardTabs } from './CardTabs.js';
export { default as CardTitle } from './CardTitle.js';
export { default as QuickActionCards } from './QuickActionCards.js';
export { default as FormSections, FormGrid } from './FormSections.js';
export { default as FileDrop } from './FileDrop.js';
export { default as useSection } from './useSection.js';
export { default as AdminPagination, pageWindow } from './AdminPagination.js';
export { default as AdminBulkActions } from './AdminBulkActions.js';
export { default as AdminCard } from './AdminCard.js';
export { AdminInput, AdminTextarea, AdminSelect } from './AdminInput.js';
export { default as AdminModal } from './AdminModal.js';
export { default as EditableFieldset } from './EditableFieldset.js';
export { default as DeleteButton } from './DeleteButton.js';
export { default as ToggleButton } from './ToggleButton.js';
export { default as EmptyState } from './EmptyState.js';
export { default as DashboardIcon } from './DashboardIcon.js';
export { default as QueryError } from './QueryError.js';
export { default as UnsavedChangesStatus } from './UnsavedChangesStatus.js';
export { default as AdminTutorial } from './AdminTutorial.js';
export { default as AdminHealthPanel, useHealthCheck, HealthStatusBadge, HEALTH_COLORS } from './AdminHealthPanel.js';

export { default as useAdminAction, useBulkAdminAction } from './useAdminAction.js';
export { default as useCrudHandlers } from './useCrudHandlers.js';
export {
  default as useUnsavedChangesGuard,
  useUnsavedChanges,
  useHasUnsavedChanges,
  hasUnsavedChanges,
  confirmLeave,
  useGuardedNavigate,
  allowNextNavigation,
} from './useUnsavedChangesGuard.js';
export { default as useFilteredItems } from './useFilteredItems.js';
export { default as useSavedViews } from './useSavedViews.js';

// Working together (with okjt/laravel-kit's collaboration API)
export { useModules, moduleForPathIn, initials, collaboratorColor } from './modules.js';
export { CollaborationProvider, useCollaboration, HEARTBEAT_MS } from './CollaborationContext.js';
export { default as CollaboratorAvatars, CollaboratorAvatar } from './CollaboratorAvatars.js';
export { default as ActivityPanel } from './ActivityPanel.js';
export { default as useActivityPanel } from './useActivityPanel.js';
export { default as VersionHistoryDrawer } from './VersionHistoryDrawer.js';
export { default as ShareModal } from './ShareModal.js';

// The shell
export { default as DashboardShell } from './DashboardShell.js';
export { default as DashboardSidebar } from './DashboardSidebar.js';
export { revealSidebarItem } from './SidebarNav.js';
export { default as DashboardTabBar } from './DashboardTabBar.js';
export { tabBarItems, activeNavItem, sidebarActivePath } from './tabBar.js';
export { default as PageSkeleton, PageSkeletonShape, SKELETON_GRACE_MS } from './PageSkeleton.js';
export { skeletonVariantFor, DEFAULT_SKELETON_PATTERNS, SKELETON_VARIANTS } from './skeletonShapes.js';
export { default as DashboardHeader } from './DashboardHeader.js';

// Signing in
export { AuthProvider, useAuth, default as AuthContext } from './AuthContext.js';
export { default as GoogleButton } from './GoogleButton.js';
export { default as NotificationsBell, useNotifications } from './NotificationsBell.js';
export { default as NotificationsPanel } from './NotificationsPanel.js';
export { loginWithPasskey, registerPasskey, passkeysSupported } from './passkeys.js';

// Sign-in pages and the account menu
export { default as AuthLayout, AuthField, AuthSelect, AuthCheck, AuthSubmit, AuthError } from './AuthLayout.js';
export { default as SignInPage } from './SignInPage.js';
export { default as GoogleCallbackPage } from './GoogleCallbackPage.js';
export { default as VerifyEmailPage } from './VerifyEmailPage.js';
export { default as ForgotPasswordPage } from './ForgotPasswordPage.js';
export { default as ResetPasswordPage } from './ResetPasswordPage.js';
export { default as ConfirmPasswordPage } from './ConfirmPasswordPage.js';
export { default as TwoFactorForm } from './TwoFactorForm.js';
export { default as AcceptInvitePage } from './AcceptInvitePage.js';
export { default as AccountMenu } from './AccountMenu.js';
export { default as TwoPaneDialog } from './TwoPaneDialog.js';
export { default as TwoPaneForm, FieldError } from './TwoPaneForm.js';
export { default as useGlassToolbar } from './useGlassToolbar.js';
export { default as AdminSwitches } from './AdminSwitches.js';
export { default as AdminMediaLibrary } from './AdminMediaLibrary.js';
export { default as MediaPicker } from './MediaPicker.js';
export { default as AdminSiteSettings } from './AdminSiteSettings.js';
export { default as AdminPageCopy } from './AdminPageCopy.js';
export { default as AdminPagePhotos } from './AdminPagePhotos.js';
export { default as AdminFaqs } from './AdminFaqs.js';
export { default as AdminContactMessages } from './AdminContactMessages.js';
export { default as AdminPrivacy } from './AdminPrivacy.js';
export { default as AdminMpesaSettings } from './AdminMpesaSettings.js';
export { default as StkPrompt } from './StkPrompt.js';
export { default as SettingField, readList, writeList } from './SettingField.js';
export { default as AdminToolbarPicker, pickerSummary } from './AdminToolbarPicker.js';
export { default as AdminToolbarStatus } from './AdminToolbarStatus.js';
