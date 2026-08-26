import { Routes } from '@angular/router';
import {Dashboard} from './pages/dashboard/dashboard';
import {Clients} from './pages/clients/clients';
import {Devis} from './pages/devis/devis';
import {Factures} from './pages/factures/factures';
import {Parametres} from './pages/parametres/parametres';
import {Login} from './pages/auth/login/login';
import {Layout} from './layout/layout';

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
    path: '',
    component: Layout,
    children: [
      {
        path: 'dashboard',
        component: Dashboard,
      },
      {
        path: 'clients',
        component: Clients,
      },
      {
        path: 'devis',
        component: Devis,
      },
      {
        path: 'factures',
        component: Factures,
      },
      {
        path: 'parametres',
        component: Parametres,
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'connexion',
  },
];
