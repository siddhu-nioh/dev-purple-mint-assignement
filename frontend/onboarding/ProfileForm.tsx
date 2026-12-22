"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api, messageOf, RequestError } from "@/frontend/api";
import { Icon } from "@/frontend/components/Icon";
import { AuthBackdrop } from "@/frontend/components/AuthBackdrop";
import { FormButton } from "@/frontend/components/ui";
import { isUsername } from "@/shared/validate";
import type { Profile } from "@/shared/types";
import { CropPhoto } from "./CropPhoto";

const box = (bad: boolean) => `h-14 w-full rounded-lg border bg-white px-[15px] text-[16px] text-body outline-none focus:ring-2 ${bad ? "border-[1.5px] border-danger focus:ring-danger/15" : "border-line focus:border-body focus:ring-body/10"}`;
type Field = "firstName" | "lastName" | "username" | "avatar" | "form";

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const picker = useRef<HTMLInputElement>(null);
  const [first, setFirst] = useState(profile.firstName);
  const [last, setLast] = useState(profile.lastName);
  const [username, setUsername] = useState(profile.username ?? "");
  const [avatar, setAvatar] = useState(profile.avatar ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);
  const [tries, setTries] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const filled = !!(first.trim() && last.trim() && username.trim());
  const bad = (f: Field) => error?.field === f;

  const pick = (f: File | undefined) => {
    if (picker.current) picker.current.value = "";
    if (!f) return;
    if (!["image/png", "image/jpeg"].includes(f.type)) return setError({ field: "avatar", text: "This file type isn't supported. Please use a PNG or JPG." });
    if (f.size > 5 * 1024 * 1024) return setError({ field: "avatar", text: "This file is too large. Please use a PNG or JPG under 5MB." });
    setError(null); setFile(f);
  };

  const checkUsername = async (name: string) => {
    if (!name.trim()) return true;
    const r = await api<{ ok: boolean; error?: string; suggestions: string[] }>("username", "POST", { username: name, firstName: first, lastName: last });
    setTries(r.suggestions);
    setError((e) => (r.ok ? (e?.field === "username" ? null : e) : { field: "username", text: r.error ?? "This username is already taken." }));
    return r.ok;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!avatar) return setError({ field: "avatar", text: "A profile photo is required" });
    setBusy(true); setError(null);
    try {
      if (await checkUsername(username)) {
        const r = await api<{ next: string }>("profile", "PUT", { firstName: first, lastName: last, username, avatar });
        router.push(r.next); router.refresh();
        return;
      }
    } catch (err) {
      setError({ field: (err instanceof RequestError && (err.field as Field)) || "form", text: messageOf(err) });
    }
    setBusy(false);
  };

  const slug = username.trim().toLowerCase();
  return (
    <main className="relative min-h-screen font-inter">
      <AuthBackdrop />
      <div className="relative flex justify-center px-4 pb-10" style={{ paddingTop: "max(16px, calc(50vh - 258px))" }}>
        <form noValidate onSubmit={submit} className="w-full max-w-[440px] rounded-[20px] border border-line bg-white px-6 py-12 shadow-card sm:px-10">
          <h1 className="text-center text-[28px] font-bold leading-[34px] text-body">Complete your profile</h1>
          <p className="mt-6 text-center text-[14px] leading-[17px] text-muted">This is how fans will see you.</p>
          <input ref={picker} type="file" accept="image/png,image/jpeg" className="sr-only" tabIndex={-1} aria-label="Profile photo file" onChange={(e) => pick(e.target.files?.[0])} />
          {avatar ? (
            <div className="mt-6 flex flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL the user just cropped */}
              <img src={avatar} alt="Your profile photo" className="size-[84px] rounded-full object-cover" />
              <button type="button" onClick={() => picker.current?.click()} className="mt-3 text-[14px] leading-[17px] text-muted underline underline-offset-2">Replace Photo</button>
            </div>
          ) : (
            <button type="button" onClick={() => picker.current?.click()} aria-label="Add a profile photo" className={`relative mx-auto mt-6 flex size-[90px] items-center justify-center rounded-full bg-[#d9d9d9] text-[#808080] ${bad("avatar") ? "ring-2 ring-inset ring-red" : ""}`}>
              <Icon name="user" size={43} weight={2.3} />
              <span className="absolute bottom-0 right-0 flex size-[22px] items-center justify-center rounded-full bg-body text-white"><Icon name="plus" size={10} weight={4} /></span>
            </button>
          )}
          {bad("avatar") && <p role="alert" className="mt-6 flex items-center justify-center gap-[7px] text-[12px] leading-4 text-[#a11d1d]"><Icon name="warning" size={14} className="text-red" />{error?.text}</p>}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {([["firstName", "First Name", "First name", first, setFirst, "given-name"], ["lastName", "Last Name", "Last name", last, setLast, "family-name"]] as const).map(([id, label, ph, value, set, auto]) => (
              <div key={id}>
                <label htmlFor={id} className="block text-[13px] font-medium leading-4 text-muted">{label}</label>
                <input id={id} value={value} maxLength={60} autoComplete={auto} placeholder={ph} aria-invalid={bad(id)} onChange={(e) => { set(e.target.value); if (bad(id)) setError(null); }} className={`mt-[6px] ${box(bad(id))}`} />
                {bad(id) && <p role="alert" className="mt-1 text-[12px] text-danger">{error?.text}</p>}
              </div>
            ))}
          </div>
          <label htmlFor="username" className="mt-6 block text-[13px] font-medium leading-4 text-muted">Username</label>
          <input id="username" value={username} maxLength={30} autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="Choose a username" aria-invalid={bad("username")} aria-describedby="username-error"
            onChange={(e) => { setUsername(e.target.value.replace(/\s/g, "").toLowerCase()); setTries([]); if (bad("username")) setError(null); }}
            onBlur={() => { if (isUsername(slug) && slug !== profile.username) checkUsername(slug).catch(() => {}); }}
            className={`mt-[6px] ${box(bad("username"))}`} />
          {bad("username") && <p id="username-error" role="alert" className="mt-[6px] flex items-center gap-[7px] text-[12px] leading-4 text-danger"><Icon name="warning" size={14} className="text-body" />{error?.text}</p>}
          {tries.length > 0 && (
            <div className="mt-[5px] flex flex-wrap gap-2 text-[12px] leading-4 text-muted"><span>Try:</span>
              {tries.map((t) => <button key={t} type="button" onClick={() => { setUsername(t); setTries([]); setError(null); }} className="rounded-full bg-[#f2f1f4] px-[10px] py-[3.5px] text-ink hover:bg-line">{t}</button>)}
            </div>
          )}
          <p className="mt-6 truncate text-center text-[12px] leading-[15px] text-muted">creators.app/{slug || "username"}</p>
          {bad("form") && <p role="alert" className="mt-3 text-center text-[13px] text-danger">{error?.text}</p>}
          <FormButton className="mt-6 font-medium" busy={busy} disabled={!filled} tone={bad("avatar") ? "bg-[#8a8a94]" : avatar ? "bg-brand hover:bg-[#4a1fe6]" : undefined}>Continue</FormButton>
        </form>
      </div>
      {file && <CropPhoto file={file} onCancel={() => setFile(null)} onRetry={() => { setFile(null); picker.current?.click(); }} onSave={(url) => { setAvatar(url); setFile(null); setError(null); }} />}
    </main>
  );
}
