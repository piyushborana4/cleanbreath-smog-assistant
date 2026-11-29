import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  deleteUserSavedPlan,
  listUserSavedPlans,
  saveCommunityChecklistToCloud,
  savePlanToCloud,
  signInAsGuest,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
  type SavedPlanRecord,
} from '../services/firebase';
import type { AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { CommunityChecklist } from '../shared/schemas/community.schema';
import type { PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import type { HouseholdProfile } from '../shared/schemas/profile.schema';

function formatAnonymousAuthError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : fallback;
  return msg.includes('operation-not-allowed') || msg.includes('admin-restricted-operation') ? 'Anonymous sign-in is disabled in Firebase Console. Enable Authentication > Sign-in method > Anonymous, or sign in with Google.' : msg;
}

/**
 * Manages Firebase user session, saved daily plans, and community checklist cloud publishing.
 */
export function useCleanBreathAuth(
  profile: HouseholdProfile,
  aqi: AirQualitySnapshot | null,
  plan: PersonalizedDailyPlan | null,
  checklist: CommunityChecklist | null,
) {
  const [user, setUser] = useState<User | null>(null);
  const [savedPlans, setSavedPlans] = useState<SavedPlanRecord[]>([]);
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);

  useEffect(() => {
    const syncPlans = async (nextUser: User | null): Promise<void> => {
      setUser(nextUser);
      if (!nextUser) {
        setSavedPlans([]);
        return;
      }
      try {
        setSavedPlans(await listUserSavedPlans(nextUser));
      } catch {
        // Non-fatal if rules or index are not ready
      }
    };
    return subscribeToAuth((nextUser) => {
      void syncPlans(nextUser);
    });
  }, []);

  const handleSignIn = useCallback(async () => {
    setCloudStatus(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setCloudStatus(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  }, []);

  const handleSignInAnonymously = useCallback(async () => {
    setCloudStatus(null);
    try {
      await signInAsGuest();
    } catch (err) {
      setCloudStatus(formatAnonymousAuthError(err, 'Guest sign-in unavailable.'));
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setCloudStatus(null);
  }, []);

  const handleSavePlan = useCallback(async () => {
    if (!aqi || !plan) return;
    setCloudStatus('Saving...');
    try {
      const targetUser = user ?? (await signInAsGuest());
      await savePlanToCloud(targetUser, profile, aqi, plan);
      setSavedPlans(await listUserSavedPlans(targetUser));
      setCloudStatus('saved');
    } catch (err) {
      setCloudStatus(formatAnonymousAuthError(err, 'Could not save plan.'));
    }
  }, [aqi, plan, profile, user]);

  const handleDeletePlan = useCallback(
    async (planId: string) => {
      if (!user) return;
      await deleteUserSavedPlan(user, planId);
      setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
    },
    [user],
  );

  const handlePublishChecklist = useCallback(async () => {
    if (!checklist) return null;
    try {
      const targetUser = user ?? (await signInAsGuest());
      return await saveCommunityChecklistToCloud(targetUser, checklist, true);
    } catch {
      return null;
    }
  }, [checklist, user]);

  return {
    user,
    savedPlans,
    cloudStatus,
    handleSignIn,
    handleSignInAnonymously,
    handleSignOut,
    handleSavePlan,
    handleDeletePlan,
    handlePublishChecklist,
  };
}
