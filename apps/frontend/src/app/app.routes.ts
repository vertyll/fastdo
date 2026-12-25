import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin-guard';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home-page').then(m => m.HomePage),
    title: 'interface.page_titles.home',
    pathMatch: 'full',
    canActivate: [guestGuard],
  },
  {
    path: 'terms',
    title: 'interface.page_titles.terms',
    loadComponent: () => import('./terms-and-policies/terms-page').then(m => m.TermsPage),
  },
  {
    path: 'privacy-policy',
    title: 'interface.page_titles.privacy_policy',
    loadComponent: () => import('./terms-and-policies/privacy-policy-page').then(m => m.PrivacyPolicyPage),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard-page').then(m => m.DashboardPage),
    title: 'interface.page_titles.dashboard',
    canActivate: [authGuard],
  },
  {
    path: 'projects',
    title: 'interface.page_titles.projects',
    loadChildren: () => import('./project/project.routes').then(m => m.projectRoutes),
    canActivate: [authGuard],
  },
  {
    path: 'user-profile',
    title: 'interface.page_titles.user_profile',
    loadComponent: () => import('./user/user-profile-page').then(m => m.UserProfilePage),
    canActivate: [authGuard],
  },
  {
    path: 'notification-settings',
    title: 'interface.page_titles.notification_settings',
    loadComponent: () => import('./notification/notification-settings-page').then(m => m.NotificationSettingsPage),
    canActivate: [authGuard],
  },
  {
    path: 'admin/translations',
    title: 'interface.page_titles.translations',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/translations-page').then(m => m.TranslationsPage),
  },
  {
    path: 'admin/roles',
    title: 'interface.page_titles.roles',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/roles-page').then(m => m.RolesPage),
  },
  {
    path: 'admin/users',
    title: 'interface.page_titles.users',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/users-page').then(m => m.UsersPage),
  },
  {
    path: '**',
    redirectTo: 'projects',
  },
];
