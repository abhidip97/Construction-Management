export const roleName = (r) => (r === 'superadmin' ? 'Super Admin' : ROLE_LABELS[r])
export const ROLE_LABELS = {
  admin: 'Admin',
  project_manager: 'Project Manager',
  site_engineer: 'Site Engineer',
  client: 'Client',
}
