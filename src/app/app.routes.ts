import { Routes } from '@angular/router';
import { loadRemoteModule } from '@softarc/native-federation-runtime';
import { authGuard } from './auth/auth.guard';
import { LoginComponent } from './auth/login/login.component';
import { RoleRedirectComponent } from './auth/role-redirect.component';
import { ShellLayoutComponent } from './layout/shell-layout/shell-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: '',
    component: ShellLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'pases',
        loadChildren: () =>
          loadRemoteModule<{ routes: unknown }>({
            remoteName: 'mfe-pases',
            exposedModule: './Routes',
          }).then((m) => m.routes as never),
      },
      {
        path: 'pagos',
        loadChildren: () =>
          loadRemoteModule<{ routes: unknown }>({
            remoteName: 'mfe-pagos',
            exposedModule: './Routes',
          }).then((m) => m.routes as never),
      },
      {
        path: 'gastos',
        loadChildren: () =>
          loadRemoteModule<{ routes: unknown }>({
            remoteName: 'mfe-gastos',
            exposedModule: './Routes',
          }).then((m) => m.routes as never),
      },
      {
        // React 19 MFE: the Angular wrapper loads the remote via loadRemoteModule internally.
        // DirectorioReactComponent is an Angular component that bridges React with the shell.
        // The remote's './Component' exposes a mount(el) function (not an Angular component),
        // so we use the wrapper instead of routing directly to the remote module.
        path: 'directorio',
        loadComponent: () =>
          import('./directorio/directorio-react.component').then(
            (m) => m.DirectorioReactComponent
          ),
      },
      {
        path: 'anuncios',
        loadComponent: () =>
          import('./anuncios/anuncios-svelte.component').then(
            (m) => m.AnunciosSvelteComponent
          ),
      },
      {
        // Role-based redirect: comite → /gastos, habitante/vigilante → /pases
        path: '',
        component: RoleRedirectComponent,
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
