import { db, badgeShareImagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  deleteObject,
  deleteObjectsUnder,
  isObjectStorageConfigured,
} from "../lib/objectStorage";
import { getClerkIdHash } from "./accountDeletionGuard";

export function getBadgeShareObjectPath(
  clerkId: string,
  badgeId: string,
): string {
  return `/objects/badge-shares/${getClerkIdHash(clerkId)}/${getClerkIdHash(badgeId)}.png`;
}

export async function deleteBadgeShareObject(objectPath: string): Promise<void> {
  await deleteObject(objectPath);
}

/**
 * Prevents in-flight image generation from leaving a late object behind,
 * removes every stored badge image, then removes the user's job records.
 */
export async function deleteBadgeSharesForUser(clerkId: string): Promise<void> {
  const rows = await db
    .select({ objectPath: badgeShareImagesTable.objectPath })
    .from(badgeShareImagesTable)
    .where(eq(badgeShareImagesTable.clerkId, clerkId));

  const objectPaths = Array.from(
    new Set(
      rows
        .map(({ objectPath }) => objectPath)
        .filter((objectPath): objectPath is string => Boolean(objectPath)),
    ),
  );

  // With no bucket configured no image can have been stored, so an account
  // that has none must still be deletable.
  if (objectPaths.length > 0 || isObjectStorageConfigured()) {
    await Promise.all(objectPaths.map(deleteBadgeShareObject));
    await deleteObjectsUnder(`/objects/badge-shares/${getClerkIdHash(clerkId)}/`);
  }
  await db
    .delete(badgeShareImagesTable)
    .where(eq(badgeShareImagesTable.clerkId, clerkId));
}