import type { Readable } from "node:stream";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

/**
 * Private file storage on any S3-compatible bucket.
 *
 * Files are referred to by "/objects/<key>" paths; that is what the database
 * stores, so the bucket can change without touching any rows.
 */

const PREFIX = "/objects/";

export function isObjectStorageConfigured(): boolean {
  return Boolean(process.env.S3_BUCKET);
}

let client: S3Client | null = null;

function storage(): { client: S3Client; bucket: string } {
  const bucket = process.env.S3_BUCKET;
  const endpoint = process.env.S3_ENDPOINT;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "Object storage is not configured. Set S3_BUCKET, S3_ENDPOINT, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY.",
    );
  }
  client ??= new S3Client({
    endpoint,
    region: process.env.S3_REGION || "auto",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId, secretAccessKey },
  });
  return { client, bucket };
}

function toKey(objectPath: string): string {
  if (!objectPath.startsWith(PREFIX) || objectPath.length === PREFIX.length) {
    throw new Error("Invalid object path");
  }
  return objectPath.slice(PREFIX.length);
}

export async function putObject(
  objectPath: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  const { client, bucket } = storage();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: toKey(objectPath),
      Body: body,
      ContentType: contentType,
    }),
  );
}

/** Returns null when the object does not exist. */
export async function getObject(objectPath: string): Promise<{
  stream: Readable;
  contentType?: string;
  size?: number;
} | null> {
  const { client, bucket } = storage();
  try {
    const result = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: toKey(objectPath) }),
    );
    return {
      stream: result.Body as Readable,
      contentType: result.ContentType,
      size: result.ContentLength,
    };
  } catch (err) {
    if (err instanceof NoSuchKey) return null;
    throw err;
  }
}

/** Deleting an object that does not exist succeeds. */
export async function deleteObject(objectPath: string): Promise<void> {
  const { client, bucket } = storage();
  await client.send(
    new DeleteObjectCommand({ Bucket: bucket, Key: toKey(objectPath) }),
  );
}

export async function deleteObjectsUnder(pathPrefix: string): Promise<void> {
  const { client, bucket } = storage();
  let ContinuationToken: string | undefined;
  do {
    const page = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: toKey(pathPrefix),
        ContinuationToken,
      }),
    );
    for (const { Key } of page.Contents ?? []) {
      if (Key) await client.send(new DeleteObjectCommand({ Bucket: bucket, Key }));
    }
    ContinuationToken = page.NextContinuationToken;
  } while (ContinuationToken);
}
