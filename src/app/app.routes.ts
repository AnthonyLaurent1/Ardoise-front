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
import {ClientDetail} from './pages/client-detail/client-detail';
import {QuoteForm} from './pages/quote-form/quote-form/quote-form';
import { QuotePreview } from './pages/quotes-preview/quotes-preview';
import { InvoiceFromQuote } from './pages/invoice-from-quote/invoice-from-quote';
import {InvoiceChoice} from './pages/invoice-choice/invoice-choice';
import {InvoiceForm} from './pages/invoice-form/invoice-form';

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
      { path: 'clients/:id', component: ClientDetail },
      { path: 'devis', component: Devis },
      { path: 'devis/nouveau', component: QuoteForm },
      { path: 'devis/previsualisation', component: QuotePreview },
      {path: 'devis/:id/modifier',component: QuoteForm,},
      {path: 'devis/:id/previsualisation', component: QuotePreview,},
      { path: 'factures', component: Factures },
      { path: 'factures/nouvelle', component: InvoiceChoice },
      {path: 'factures/nouvelle/depuis-devis/:quoteId', component: InvoiceFromQuote },
      { path: 'factures/nouvelle/sans-devis', component: InvoiceForm },
      { path: 'parametres', component: Parametres },
    ],
  },
  {
    path: '**',
    component: UnknownRouteRedirect,
  },
];
