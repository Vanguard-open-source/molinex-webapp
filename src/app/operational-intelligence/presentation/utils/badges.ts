import { AlertPriority } from '../../domain/model/alert-priority';

/** Priorities are always shown with their name; the color only reinforces it. */
export const priorityBadge = (priority: AlertPriority): string => {
  if (priority === 'LOW') return 'badge badge--info';
  return priority === 'MEDIUM' ? 'badge badge--warning' : 'badge badge--critical';
};
