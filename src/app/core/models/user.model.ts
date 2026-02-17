export type UserRole = 'habitante' | 'vigilante' | 'comite';

export interface Casa {
  id: string;
  numero: string;
  calle_id: string;
  calle?: Calle;
  esta_al_dia: boolean;
  residentes?: User[];
  createdAt: string;
}

export interface Calle {
  id: string;
  nombre: string;
  descripcion?: string;
  casas_count?: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono: string;
  rol: UserRole;
  casa_id?: string;
  casa?: Casa & { calle: Calle };
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  user: Pick<User, 'id' | 'email' | 'nombre' | 'apellido' | 'rol' | 'casa_id'>;
  access_token: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
  telefono: string;
  rol: UserRole;
  casa_id?: string;
}

export interface MenuItem {
  label: string;
  route: string;
  icon: string;
}

export const MENU_BY_ROLE: Record<UserRole, MenuItem[]> = {
  comite: [
    { label: 'Dashboard', route: '/gastos', icon: 'layout-dashboard' },
    { label: 'Pagos', route: '/pagos', icon: 'credit-card' },
    { label: 'Directorio', route: '/directorio', icon: 'users' },
    { label: 'Anuncios', route: '/anuncios', icon: 'megaphone' },
  ],
  habitante: [
    { label: 'Mis Pases', route: '/pases', icon: 'ticket' },
    { label: 'Estado de Cuenta', route: '/pagos', icon: 'wallet' },
  ],
  vigilante: [
    { label: 'Escanear Pase', route: '/pases/escanear', icon: 'scan' },
  ],
};
