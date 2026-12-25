import { RoleEnum } from '../shared/enums/role.enum';

/** A place of the application, or something that can be begun there. */
export interface Place {
  readonly label: string;
  readonly icon: string;
  readonly path: string;
  /** Who it is for; everybody signed in without it. */
  readonly roles?: readonly RoleEnum[];
}

/** A part of the application: its name stands in the top bar, and what is in it in the side bar. */
export interface NavModule {
  readonly label: string;
  readonly icon: string;
  readonly places: readonly Place[];
  /** What can be begun from anywhere in the module; a line parts it from the places. */
  readonly actions?: readonly Place[];
}

/** The navigation: the only place to change when a module, a place or an action comes or goes. */
export const NAV_MODULES: readonly NavModule[] = [
  {
    label: 'interface.navbar.work',
    icon: 'heroClipboardDocumentList',
    places: [
      { path: '/dashboard', label: 'interface.navbar.dashboard', icon: 'heroSquares2x2' },
      { path: '/projects', label: 'interface.navbar.projects', icon: 'heroClipboardDocumentList' },
    ],
    actions: [{ path: '/projects/new', label: 'interface.project.add_project', icon: 'heroPlus' }],
  },
  {
    label: 'interface.navbar.admin',
    icon: 'heroCog6Tooth',
    places: [
      { path: '/admin/users', label: 'interface.navbar.users', icon: 'heroUsers', roles: [RoleEnum.Admin] },
      { path: '/admin/roles', label: 'interface.navbar.roles', icon: 'heroShieldCheck', roles: [RoleEnum.Admin] },
      {
        path: '/admin/translations',
        label: 'interface.navbar.translations',
        icon: 'heroLanguage',
        roles: [RoleEnum.Admin],
      },
    ],
  },
];

/** The modules with only what a person of these roles may open; a module with nothing left is not there. */
export function modulesFor(roles: readonly RoleEnum[], modules = NAV_MODULES): NavModule[] {
  const open = ({ roles: allowed }: Place): boolean => !allowed || allowed.some(role => roles.includes(role));
  return modules
    .map(module => ({ ...module, places: module.places.filter(open), actions: module.actions?.filter(open) ?? [] }))
    .filter(({ places }) => places.length > 0);
}

/** The module that a page belongs to, by its address. */
export function moduleAt(modules: readonly NavModule[], url: string): NavModule | undefined {
  const [path = ''] = url.split(/[?#]/);
  return modules.find(({ places }) =>
    places.some(place => path === place.path || (place.path !== '/' && path.startsWith(`${place.path}/`))),
  );
}
