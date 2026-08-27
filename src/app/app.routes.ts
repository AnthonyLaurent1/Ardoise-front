import { Routes } from '@angular/router';
import {Dashboard} from './pages/dashboard/dashboard';
import {Clients} from './pages/clients/clients';
import {Devis} from './pages/devis/devis';
import {Factures} from './pages/factures/factures';
import {Parametres} from './pages/parametres/parametres';
import {Login} from './pages/auth/login/login';
import {Layout} from './layout/layout';
import {Inscription} from './pages/auth/inscription/inscription';
import {authGuard} from './core/auth/auth.guard';
import { UnknownRouteRedirect } from './core/auth/unknown-route-redirect';
import {VerificationEmail} from './pages/auth/verification-email/verification-email';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'connexion',
  },
  {
    path: 'connexion',
    component: Login,
  },
  {
    path: 'inscription',
    component: Inscription,
  },
  {
    path: 'verification-email',
    component: VerificationEmail,
  },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'clients', component: Clients },
      { path: 'devis', component: Devis },
      { path: 'factures', component: Factures },
      { path: 'parametres', component: Parametres },
    ],
  },
  {
    path: '**',
    component: UnknownRouteRedirect,
  },
];
