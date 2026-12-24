import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin-guard';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home-page').then(m => m.HomePage),
    title: 'PageTitles.home',
    pathMatch: 'full',
    canActivate: [guestGuard],
  },
  {
    path: 'terms',
    title: 'PageTitles.terms',
    loadComponent: () => import('./terms-and-policies/terms-page').then(m => m.TermsPage),
  },
  {
    path: 'privacy-policy',
    title: 'PageTitles.privacyPolicy',
    loadComponent: () => import('./terms-and-policies/privacy-policy-page').then(m => m.PrivacyPolicyPage),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard-page').then(m => m.DashboardPage),
    title: 'PageTitles.dashboard',
    canActivate: [authGuard],
  },
  {
    path: 'projects',
    title: 'PageTitles.projects',
    loadChildren: () => import('./project/project.routes').then(m => m.projectRoutes),
    canActivate: [authGuard],
  },
  {
    path: 'user-profile',
    title: 'PageTitles.userProfile',
    loadComponent: () => import('./user/user-profile-page').then(m => m.UserProfilePage),
    canActivate: [authGuard],
  },
  {
    path: 'notification-settings',
    title: 'PageTitles.notificationSettings',
    loadComponent: () => import('./notification/notification-settings-page').then(m => m.NotificationSettingsPage),
    canActivate: [authGuard],
  },
  {
    path: 'admin/translations',
    title: 'PageTitles.translations',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/translations-page').then(m => m.TranslationsPage),
  },
  {
    path: 'admin/roles',
    title: 'PageTitles.roles',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/roles-page').then(m => m.RolesPage),
  },
  {
    path: 'admin/users',
    title: 'PageTitles.users',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./admin/users-page').then(m => m.UsersPage),
  },
  {
    path: '**',
    redirectTo: 'projects',
  },
];
