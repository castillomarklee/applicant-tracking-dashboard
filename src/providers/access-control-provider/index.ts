import { AccessControlProvider } from '@refinedev/core';

export const CURRENT_ROLE = 'admin';

const PERMISSIONS = {
  admin: ['list', 'show', 'create', 'edit', 'delete'],
  recruiter: ['list', 'show', 'create', 'edit'],
  interviewer: ['list', 'show'],
};

export const accessControlProvider: AccessControlProvider = {
  can: async ({ action }) => {
    const allowed = PERMISSIONS[CURRENT_ROLE] ?? [];
    return { can: allowed.includes(action) };
  },
};
