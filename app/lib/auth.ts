import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { query } from "./db";

const COOKIE = "portfolio_admin";
const DAYS = 7;
const MIN_PASSWORD = 12;

const password = () => process.env.ADMIN_PASSWORD ?? "";
const email = () => (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
export const hasLogin = () => password().length >= MIN_PASSWORD && /^[^\s@]+@[^\s@]+$/.test(email());

// Signing with a key made from the email and password means that changing either one signs everyone out.
let cached: { from: string; key: Buffer } | undefined;
function signingKey() {
  const from = `${email()}\n${password()}`;
  if (cached?.from !== from) cached = { from, key: scryptSync(from, "portfolio-admin-session", 32) };
  return cached.key;
}
const sign = (text: string) => createHmac("sha256", signingKey()).update(text).digest();

/** Compares without revealing, through timing, how much was right. */
function same(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Both are always compared, so the answer takes as long whichever one is wrong. */
export function isLogin(givenEmail: string, givenPassword: string) {
  if (!hasLogin()) return false;
  const rightEmail = same(sign(`email:${givenEmail.trim().toLowerCase()}`), sign(`email:${email()}`));
  const rightPassword = same(sign(`password:${givenPassword}`), sign(`password:${password()}`));
  return rightEmail && rightPassword;
}

export async function startSession() {
  const body = `${Date.now() + DAYS * 86_400_000}.${randomBytes(16).toString("hex")}`;
  (await cookies()).set(COOKIE, `${body}.${sign(`session:${body}`).toString("hex")}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86_400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  await connection(); // the check below needs the time of a real visit, not of a prefetch
  if (!token || !hasLogin()) return false;
  const [expires, nonce, signature] = token.split(".");
  if (!expires || !nonce || !signature) return false;
  return same(Buffer.from(signature, "hex"), sign(`session:${expires}.${nonce}`)) && Number(expires) > Date.now();
}

/** Every admin page and action starts with this. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/** Stops password guessing: 8 wrong tries per visitor, 60 in total, every 15 minutes. */
export async function tooManyAttempts(visitor: string) {
  await query("delete from login_attempts where at < now() - interval '15 minutes'");
  const [row] = await query<{ mine: number; all: number }>(
    'select count(*) filter (where visitor = $1)::int as mine, count(*)::int as "all" from login_attempts',
    [visitor],
  );
  return row.mine >= 8 || row.all >= 60;
}

export const addAttempt = (visitor: string) => query("insert into login_attempts (visitor) values ($1)", [visitor]);
