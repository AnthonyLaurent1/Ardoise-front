import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { UnknownRouteRedirect } from './core/auth/unknown-route-redirect';
import { Layout } from './layout/layout';
import { Login } from './pages/auth/login/login';
import { Inscription } from './pages/auth/inscription/inscription';
import { VerificationEmail } from './pages/auth/verification-email/verification-email';
import { ClientDetail } from './pages/client-detail/client-detail';
import { Clients } from './pages/clients/clients';
import { Dashboard } from './pages/dashboard/dashboard';
import { Devis } from './pages/devis/devis';
import { Factures } from './pages/factures/factures';
import { InvoiceChoice } from './pages/invoice-choice/invoice-choice';
import { InvoiceForm } from './pages/invoice-form/invoice-form';
import { InvoiceFromQuote } from './pages/invoice-from-quote/invoice-from-quote';
import { Parametres } from './pages/parametres/parametres';
import { QuoteForm } from './pages/quote-form/quote-form/quote-form';

const loadQuotePreview = () =>
  import('./pages/quotes-preview/quotes-preview').then(({ QuotePreview }) => QuotePreview);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'connexion' },
  { path: 'connexion', component: Login, title: 'Connexion · Ardoise' },
  { path: 'inscription', component: Inscription, title: 'Inscription · Ardoise' },
  { path: 'verification-email', component: VerificationEmail, title: 'Confirmation · Ardoise' },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard, title: 'Aujourd’hui · Ardoise' },
      { path: 'clients', component: Clients, title: 'Clients · Ardoise' },
      { path: 'clients/:id', component: ClientDetail, title: 'Fiche client · Ardoise' },
      { path: 'documents', pathMatch: 'full', redirectTo: 'devis' },
      {
        path: 'documents/nouveau',
        loadComponent: () => import('./pages/document-create/document-create').then(({ DocumentCreate }) => DocumentCreate),
        title: 'Créer un document · Ardoise',
      },
      { path: 'devis', component: Devis, title: 'Devis · Ardoise' },
      { path: 'devis/nouveau', component: QuoteForm, title: 'Nouveau devis · Ardoise' },
      { path: 'devis/previsualisation', loadComponent: loadQuotePreview, title: 'Aperçu du devis · Ardoise' },
      { path: 'devis/:id/modifier', component: QuoteForm, title: 'Modifier le devis · Ardoise' },
      { path: 'devis/:id/previsualisation', loadComponent: loadQuotePreview, title: 'Aperçu du devis · Ardoise' },
      { path: 'factures', component: Factures, title: 'Factures · Ardoise' },
      { path: 'factures/nouvelle', component: InvoiceChoice, title: 'Nouvelle facture · Ardoise' },
      { path: 'factures/nouvelle/depuis-devis/:quoteId', component: InvoiceFromQuote, title: 'Facturer un devis · Ardoise' },
      { path: 'factures/nouvelle/sans-devis', component: InvoiceForm, title: 'Facture directe · Ardoise' },
      { path: 'parametres', component: Parametres, title: 'Entreprise · Ardoise' },
    ],
  },
  { path: '**', component: UnknownRouteRedirect },
];
