import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Guards routes that create or edit content. Send `Authorization: Bearer <BLOG_ADMIN_TOKEN>`.
 * While BLOG_ADMIN_TOKEN is not set, every write is refused.
 */
export function rejectUnlessAdmin(req: NextRequest): NextResponse | null {
  const expected = process.env.BLOG_ADMIN_TOKEN;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (expected && given && timingSafeEqual(digest(given), digest(expected))) return null;
  return NextResponse.json({ error: "Not authorized" }, { status: 401 });
}
