/** Talks to the backend's admin addresses. The backend refuses anyone but the admin. */
import { call } from './auth';

export interface ListedAccount {
  id: number;
  email: string;
  is_admin: boolean;
}

export const fetchAccounts = (): Promise<ListedAccount[]> => call('admin/users');

export const deleteAccount = async (id: number): Promise<void> => {
  await call(`admin/users/${id}`, undefined, 'DELETE');
};
