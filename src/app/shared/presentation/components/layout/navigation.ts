type PlanFeature = string;
import { NavigationGroup, NavigationItem } from '../side-navigation/side-navigation';

export type MillRole = 'administrator' | 'operator' | 'technician';

interface Entry extends NavigationItem {
  readonly roles: readonly MillRole[];
  readonly features?: readonly PlanFeature[];
}

const ALL: readonly MillRole[] = ['administrator', 'operator', 'technician'];
const PRODUCTION: readonly MillRole[] = ['administrator', 'operator'];
const MAINTENANCE: readonly MillRole[] = ['administrator', 'technician'];
const ADMIN: readonly MillRole[] = ['administrator'];

const entry = (
  icon: string,
  key: string,
  path: string,
  roles: readonly MillRole[],
  features?: readonly PlanFeature[],
): Entry => ({ icon, label: `navigation.items.${key}`, path, roles, features });

const MILL_GROUPS: readonly { label: string; items: readonly Entry[] }[] = [
  {
    label: 'navigation.groups.plant',
    items: [
      entry('conveyor_belt', 'operations', '/production', PRODUCTION, ['PRODUCTION_RECORDS']),
      entry('fact_check', 'quality', '/quality', PRODUCTION, ['QUALITY_INDICATORS']),
    ],
  },
  {
    label: 'navigation.groups.assets',
    items: [
      entry('precision_manufacturing', 'machinery', '/assets/machinery', MAINTENANCE, [
        'MAINTENANCE_MANAGEMENT',
      ]),
      entry('build_circle', 'maintenance', '/assets/maintenance', MAINTENANCE, [
        'MAINTENANCE_MANAGEMENT',
      ]),
    ],
  },
  {
    label: 'navigation.groups.intelligence',
    items: [
      entry('sensors', 'readings', '/intelligence/readings', MAINTENANCE, [
        'OPERATIONAL_DASHBOARD',
      ]),
      entry('troubleshoot', 'anomalies', '/intelligence/anomalies', MAINTENANCE, [
        'ALERTS_AND_RECOMMENDATIONS',
      ]),
      entry('notification_important', 'alerts', '/intelligence/alerts', MAINTENANCE, [
        'ALERTS_AND_RECOMMENDATIONS',
      ]),
      entry('lightbulb', 'recommendations', '/intelligence/recommendations', MAINTENANCE, [
        'ALERTS_AND_RECOMMENDATIONS',
      ]),
    ],
  },
  {
    label: 'navigation.groups.analysis',
    items: [
      entry('monitoring', 'reports', '/reports', ADMIN, [
        'OPERATIONAL_DASHBOARD',
        'ADVANCED_REPORTS',
        'OPERATIONAL_TRENDS',
      ]),
    ],
  },
  {
    label: 'navigation.groups.administration',
    items: [
      entry('manage_accounts', 'users', '/iam/team', ADMIN),
      entry('credit_card', 'subscription', '/commercial/subscription', ADMIN),
    ],
  },
];

const ACCOUNT_GROUP: NavigationGroup = {
  label: 'navigation.groups.account',
  items: [
    entry('factory', 'mills', '/iam/mills', ALL),
    entry('person', 'profile', '/iam/profile', ALL),
    entry('sell', 'plans', '/commercial/plans', ALL),
  ],
};

/**
 * Menu of a session: modules allowed by the mill role and, once the plan benefits are known,
 * included in the plan. The server authorizes every operation regardless of the menu.
 */
export function navigationFor(
  role: MillRole | null,
  features: ReadonlySet<PlanFeature> | null,
): NavigationGroup[] {
  if (!role) return [ACCOUNT_GROUP];
  const allowed = (item: Entry) =>
    item.roles.includes(role) &&
    (!item.features || (features !== null && item.features.some((f) => features.has(f))));
  return [
    ...MILL_GROUPS.map((group) => ({
      label: group.label,
      items: group.items.filter(allowed),
    })).filter((group) => group.items.length > 0),
    ACCOUNT_GROUP,
  ];
}
