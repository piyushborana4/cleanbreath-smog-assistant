import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { z } from 'zod';
import { LIMITS } from '../shared/constants';
import { AirQualitySnapshotSchema, type AirQualitySnapshot } from '../shared/schemas/aqi.schema';
import type { CommunityChecklist } from '../shared/schemas/community.schema';
import { PersonalizedDailyPlanSchema, type PersonalizedDailyPlan } from '../shared/schemas/plan.schema';
import type { HouseholdProfile, Language } from '../shared/schemas/profile.schema';
import { auth, db } from './firebaseClient';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

type OperationType = 'create' | 'update' | 'delete' | 'list' | 'get' | 'write';

/**
 * Saved daily plan summary stored under a user's Firestore subcollection.
 */
export interface SavedPlanRecord {
  id: string;
  locationLabel: string;
  aqi: number;
  category: AirQualitySnapshot['category'];
  personalizationSummary: string;
  planData: PersonalizedDailyPlan;
}

const SavedPlanDocSchema = z.object({
  locationLabel: z.string(),
  aqi: z.number(),
  category: AirQualitySnapshotSchema.shape.category,
  personalizationSummary: z.string(),
  planData: PersonalizedDailyPlanSchema,
});

function createSafeId(prefix: string): string {
  const raw = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return SAFE_ID_RE.test(raw) ? raw : `${prefix}-${Date.now()}`;
}

function throwFirestoreError(error: unknown, operationType: OperationType, path: string): never {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
    },
    operationType,
    path,
  };
  throw new Error(JSON.stringify(errInfo));
}

async function ensureUserAccountDoc(user: User, preferredLanguage: Language): Promise<void> {
  const userPath = `users/${user.uid}`;
  const fallbackName = user.isAnonymous ? 'Guest Family' : 'CleanBreath Member';
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: (user.displayName ?? fallbackName).slice(0, 80),
        preferredLanguage,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    throwFirestoreError(error, 'write', userPath);
  }
}

async function upsertPrimaryProfile(user: User, profile: HouseholdProfile): Promise<void> {
  const profileId = 'primary';
  const profileRef = doc(db, 'users', user.uid, 'profiles', profileId);
  const profilePath = `users/${user.uid}/profiles/${profileId}`;
  const mutableFields = {
    city: profile.location.city.slice(0, 80),
    locality: profile.location.locality.slice(0, 100),
    commuteMode: profile.commuteMode,
    homeType: profile.homeType,
    ownsAirPurifier: profile.ownsAirPurifier,
    budgetLevel: profile.budgetLevel,
    language: profile.language,
    household: profile.household,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(profileRef);
    if (existing.exists()) {
      await updateDoc(profileRef, mutableFields);
    } else {
      await setDoc(profileRef, {
        ownerUid: user.uid,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    throwFirestoreError(error, 'write', profilePath);
  }
}

/**
 * Saves the household profile and daily plan to Firestore for an authenticated user.
 */
export async function savePlanToCloud(
  user: User,
  profile: HouseholdProfile,
  aqi: AirQualitySnapshot,
  plan: PersonalizedDailyPlan,
): Promise<string> {
  await ensureUserAccountDoc(user, profile.language);
  await upsertPrimaryProfile(user, profile);

  const planId = createSafeId('plan');
  const planPath = `users/${user.uid}/plans/${planId}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'plans', planId), {
      ownerUid: user.uid,
      locationLabel: aqi.locationLabel.slice(0, 140),
      aqi: aqi.aqi,
      category: aqi.category,
      personalizationSummary: plan.personalizationSummary.slice(0, 400),
      planData: plan,
      createdAt: serverTimestamp(),
    });
    return planId;
  } catch (error) {
    throwFirestoreError(error, 'create', planPath);
  }
}

/**
 * Lists up to 10 recent saved plans belonging strictly to the signed-in user.
 */
export async function listUserSavedPlans(user: User): Promise<SavedPlanRecord[]> {
  const path = `users/${user.uid}/plans`;
  try {
    const q = query(
      collection(db, 'users', user.uid, 'plans'),
      where('ownerUid', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(LIMITS.SAVED_PLANS_QUERY_LIMIT),
    );
    const snap = await getDocs(q);
    return snap.docs.flatMap((d) => {
      const parsed = SavedPlanDocSchema.safeParse(d.data());
      return parsed.success ? [{ id: d.id, ...parsed.data }] : [];
    });
  } catch (error) {
    throwFirestoreError(error, 'list', path);
  }
}

/**
 * Deletes a saved plan owned by the user.
 */
export async function deleteUserSavedPlan(user: User, planId: string): Promise<void> {
  if (!SAFE_ID_RE.test(planId)) {
    throw new Error('Invalid plan identifier');
  }
  const path = `users/${user.uid}/plans/${planId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'plans', planId));
  } catch (error) {
    throwFirestoreError(error, 'delete', path);
  }
}

/**
 * Publishes a shareable community checklist document to Firestore.
 */
export async function saveCommunityChecklistToCloud(
  user: User,
  checklist: CommunityChecklist,
  isPublic = true,
): Promise<string> {
  const checklistId = createSafeId('chk');
  const path = `community_checklists/${checklistId}`;
  try {
    await setDoc(doc(db, 'community_checklists', checklistId), {
      ownerUid: user.uid,
      isPublic,
      settingType: checklist.settingType,
      locality: checklist.locality.slice(0, 120),
      aqi: checklist.aqi,
      shareableText: checklist.shareableText.slice(0, 4000),
      items: checklist.items.slice(0, 12),
      createdAt: serverTimestamp(),
    });
    return checklistId;
  } catch (error) {
    throwFirestoreError(error, 'create', path);
  }
}
