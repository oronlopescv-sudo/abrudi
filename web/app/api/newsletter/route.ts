import { NextResponse } from "next/server";
import { addNewsletterSubscriber } from "@/lib/db";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: unknown };
    email = String(body?.email ?? "");
  } catch {
    // corpo ilegível = email vazio
  }
  email = email.trim();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "email-invalido" }, { status: 400 });
  }
  const ok = await addNewsletterSubscriber(email);
  if (!ok) {
    return NextResponse.json({ ok: false, error: "bd-indisponivel" }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
