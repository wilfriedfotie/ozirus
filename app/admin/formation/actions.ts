'use server';

import { formationAdmin } from '@/lib/formation/adminAuth';
import { deleteWaitlistEntry, isStatus, updateWaitlistStatus } from '@/lib/formation/store';

// Actions serveur de /admin/formation : l'accès admin est revérifié à CHAQUE appel (une action serveur
// est un point d'entrée HTTP public, la page qui l'affiche ne la protège pas).

export async function setWaitlistStatus(id: string, status: string, note?: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await formationAdmin()).ok) return { ok: false, error: 'Accès refusé.' };
  if (!isStatus(status)) return { ok: false, error: 'Statut inconnu.' };
  try {
    await updateWaitlistStatus(id, status, typeof note === 'string' ? note : undefined);
    return { ok: true };
  } catch (e) {
    console.error('[admin-formation] statut', (e as Error).message);
    return { ok: false, error: 'Mise à jour impossible.' };
  }
}

export async function removeWaitlistEntry(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await formationAdmin()).ok) return { ok: false, error: 'Accès refusé.' };
  try {
    await deleteWaitlistEntry(id);
    return { ok: true };
  } catch (e) {
    console.error('[admin-formation] suppression', (e as Error).message);
    return { ok: false, error: 'Suppression impossible.' };
  }
}
