import { getApps, initializeApp } from "firebase-admin/app";
import {
  FieldValue,
  getFirestore,
  type Firestore,
} from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import * as auth from "firebase-functions/v1/auth";

export interface AuthUserLike {
  uid: string;
  displayName?: string | null;
  email?: string | null;
}

export interface InitialUserProfile {
  displayName: string;
  email: string | null;
  dailyGenerationsCount: number;
  dailyAdaptationsCount: number;
  lastQuotaResetDate: string;
  hasCompletedOnboarding: boolean;
  createdAt: FieldValue;
}

export interface InitialStreakState {
  currentStreak: number;
  longestStreak: number;
  dailyCompletionCounts: Record<string, number>;
}

function getDb(): Firestore {
  if (getApps().length === 0) {
    initializeApp();
  }
  return getFirestore();
}

export function buildUserProfilePayload(
  user: AuthUserLike,
  now: Date = new Date(),
): InitialUserProfile {
  return {
    displayName: user.displayName ?? "",
    email: user.email ?? null,
    dailyGenerationsCount: 0,
    dailyAdaptationsCount: 0,
    lastQuotaResetDate: now.toISOString().slice(0, 10),
    hasCompletedOnboarding: false,
    createdAt: FieldValue.serverTimestamp(),
  };
}

export function buildStreakPayload(): InitialStreakState {
  return {
    currentStreak: 0,
    longestStreak: 0,
    dailyCompletionCounts: {},
  };
}

/**
 * Safely creates `users/{uid}` and `users/{uid}/streaks/current` inside a
 * transaction so trigger retries never overwrite existing user progress.
 */
export async function initializeUserDocuments(
  user: AuthUserLike,
  db: Firestore,
  now: Date = new Date(),
): Promise<boolean> {
  if (!user.uid) {
    logger.warn("onUserCreated skipped because user.uid was empty");
    return false;
  }

  const userRef = db.collection("users").doc(user.uid);
  const streakRef = userRef.collection("streaks").doc("current");

  await db.runTransaction(async (tx) => {
    const [userSnap, streakSnap] = await Promise.all([
      tx.get(userRef),
      tx.get(streakRef),
    ]);

    if (!userSnap.exists) {
      tx.set(userRef, buildUserProfilePayload(user, now));
    }

    if (!streakSnap.exists) {
      tx.set(streakRef, buildStreakPayload());
    }
  });

  return true;
}

export const onUserCreated = auth.user().onCreate(async (user) => {
  await initializeUserDocuments(user, getDb());
  logger.info("Initialized profile and streak docs for new user", {
    uid: user.uid,
  });
});
