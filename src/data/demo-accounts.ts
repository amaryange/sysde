import { AGENT_PROFILE } from '@/data/agent-profile';
import { ROLE_LABELS, type AgentRole } from '@/lib/training-permissions';

export type AgentAccount = {
  id: string;
  username: string;
  name: string;
  firstName: string;
  role: AgentRole;
  roleLabel: string;
  sector: string;
};

/** Local demonstration credentials only. Replace with server authentication before production. */
const DEMO_ACCOUNTS: readonly (AgentAccount & { password: string })[] = [
  { id: 'demo-fs', username: 'fs@dev.com', password: 'SysdeFS2026!', name: 'Formateur de démonstration', firstName: 'Formateur', role: 'FS', roleLabel: ROLE_LABELS.FS, sector: 'ABIDJAN' },
  { id: 'demo-mo', username: 'mo@dev.com', password: 'SysdeMO2026!', name: AGENT_PROFILE.name, firstName: AGENT_PROFILE.firstName, role: 'MO', roleLabel: ROLE_LABELS.MO, sector: 'ABIDJAN' },
  { id: 'demo-cf', username: 'cf@dev.com', password: 'SysdeCF2026!', name: 'Contrôleur de démonstration', firstName: 'Contrôleur', role: 'CF', roleLabel: ROLE_LABELS.CF, sector: 'ABIDJAN' },
  { id: 'demo-co', username: 'co@dev.com', password: 'SysdeCO2026!', name: 'Contrôleur ordinaire de démonstration', firstName: 'Contrôleur', role: 'CO', roleLabel: ROLE_LABELS.CO, sector: 'ABIDJAN' },
  { id: 'demo-cs', username: 'cs@dev.com', password: 'SysdeCS2026!', name: 'Chef secteur de démonstration', firstName: 'Chef secteur', role: 'CS', roleLabel: ROLE_LABELS.CS, sector: 'ABIDJAN' },
  { id: 'demo-es', username: 'es@dev.com', password: 'SysdeES2026!', name: 'Équipe spéciale de démonstration', firstName: 'Équipe spéciale', role: 'ES', roleLabel: ROLE_LABELS.ES, sector: 'ABIDJAN' },
  { id: 'demo-admin', username: 'admin@dev.com', password: 'SysdeAdmin2026!', name: 'Administrateur de démonstration', firstName: 'Administrateur', role: 'ADMIN', roleLabel: ROLE_LABELS.ADMIN, sector: 'ABIDJAN' },
];

export function authenticateDemoAccount(username: string, password: string): AgentAccount | null {
  const account = DEMO_ACCOUNTS.find((candidate) =>
    candidate.username === username.trim().toLowerCase() && candidate.password === password);
  if (!account) return null;
  // Credentials never become part of the session or profile.
  return {
    id: account.id, username: account.username, name: account.name,
    firstName: account.firstName, role: account.role, roleLabel: account.roleLabel, sector: account.sector,
  };
}
