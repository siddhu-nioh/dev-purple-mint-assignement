"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { api, messageOf, RequestError } from "@/frontend/api";
import { AppleLogo, GoogleLogo, Icon } from "@/frontend/components/Icon";
import { AuthBackdrop } from "@/frontend/components/AuthBackdrop";
import { DemoNote, FormButton, Spinner } from "@/frontend/components/ui";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/shared/demo";
import { isEmail, isStrongPassword, normalizePhone } from "@/shared/validate";

type Step = "start" | "password" | "create" | "forgot" | "sent" | "code" | "newPassword";
type Next = { next: string };

/** How far above the middle of the screen each card starts, so it stays put when an error appears. */
const RISE: Record<Step, number> = { start: 257, password: 229, create: 213, forgot: 229, sent: 229, code: 193, newPassword: 213 };
const RULE = "Password must be 8+ characters and include a letter, a number, and a symbol.";

const inputBox = (bad: boolean) =>
  `flex h-14 items-center rounded-lg border bg-white px-[15px] transition-shadow focus-within:ring-2 ${bad ? "border-[1.5px] border-danger focus-within:ring-danger/15" : "border-line focus-within:border-body focus-within:ring-body/10"}`;
const inputText = "h-full min-w-0 flex-1 bg-transparent text-[16px] text-body outline-none";

const ErrorLine = ({ id, children, far }: { id: string; children: ReactNode; far?: boolean }) => (
  <p id={id} role="alert" className={`${far ? "mt-6" : "mt-2"} flex items-center gap-[6px] text-[12px] leading-4 text-danger`}><Icon name="warning" size={14} className="text-body" />{children}</p>
);

function PasswordInput({ value, onChange, placeholder, bad, describedBy, auto }: { value: string; onChange: (v: string) => void; placeholder: string; bad: boolean; describedBy?: string; auto: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className={inputBox(bad)}>
      <input autoFocus aria-label={placeholder} aria-invalid={bad} aria-describedby={describedBy} type={show ? "text" : "password"} autoComplete={auto} maxLength={128} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={inputText} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="ml-3 text-body"><Icon name={show ? "eyeOff" : "eye"} size={20} /></button>
    </div>
  );
}

function CodeInput({ value, onChange, bad }: { value: string; onChange: (v: string) => void; bad: boolean }) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const put = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return;
    const at = Math.min(i, value.length);
    const next = (value.slice(0, at) + digits + value.slice(at + digits.length)).slice(0, 6);
    onChange(next);
    boxes.current[Math.min(at + digits.length, 5)]?.focus();
  };
  return (
    <div className="flex justify-between gap-2" role="group" aria-label="6-digit code">
      {Array.from({ length: 6 }, (_, i) => (
        <input key={i} ref={(el) => { boxes.current[i] = el; }} autoFocus={i === 0} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`Digit ${i + 1}`} aria-invalid={bad} value={value[i] ?? ""}
          onChange={(e) => { const v = e.target.value; const old = value[i] ?? ""; put(i, old && v.length === 2 ? v.replace(old, "") || old : v); }}
          onPaste={(e) => { e.preventDefault(); put(0, e.clipboardData.getData("text")); }}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => {
            if (e.key === "Backspace") { e.preventDefault(); const at = value[i] ? i : i - 1; if (at >= 0) { onChange(value.slice(0, at) + value.slice(at + 1)); boxes.current[at]?.focus(); } }
            if (e.key === "ArrowLeft") boxes.current[i - 1]?.focus();
            if (e.key === "ArrowRight") boxes.current[i + 1]?.focus();
          }}
          className={`h-14 w-full min-w-0 max-w-14 rounded-lg border bg-white text-center text-[20px] font-medium outline-none focus:ring-2 ${bad ? "border-[1.5px] border-danger text-danger focus:ring-danger/15" : "border-line text-ink focus:border-body focus:ring-body/10"}`} />
      ))}
    </div>
  );
}

export function LoginFlow({ resetToken }: { resetToken: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(resetToken ? "newPassword" : "start");
  const [byPhone, setByPhone] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [shownPhone, setShownPhone] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const [note, setNote] = useState<ReactNode>(null);

  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  useEffect(() => {
    if (!resetToken) return;
    api<{ email: string | null }>("auth/reset", "POST", { token: resetToken }).then((r) => setEmail(r.email ?? ""), (e) => { setStep("start"); setError(messageOf(e)); });
  }, [resetToken]);

  const go = (s: Step) => { setStep(s); setError(""); setNote(null); setPassword(""); setCode(""); };
  const run = async (name: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(name); setError("");
    try { await fn(); } catch (e) { setError(messageOf(e)); if (e instanceof RequestError && e.field === "email" && step === "create") setStep("password"); }
    setBusy(null);
  };
  const enter = (r: Next) => { router.push(r.next); router.refresh(); };

  const submitEmail = () => {
    if (!isEmail(email)) return setError("Please enter a valid email address.");
    return run("main", async () => {
      const { exists } = await api<{ exists: boolean }>("auth/email", "POST", { email });
      go(exists ? "password" : "create");
    });
  };
  const sendCode = () => {
    if (!normalizePhone(phone)) return setError("Please enter a valid mobile number.");
    return run("main", async () => {
      const r = await api<{ phone: string; demoCode: string }>("auth/otp/send", "POST", { phone });
      go("code"); setShownPhone(r.phone); setDemoCode(r.demoCode); setWait(30);
    });
  };
  const sendReset = () => run("main", async () => {
    const r = await api<{ emailed: boolean; demoLink?: string }>("auth/reset", "POST", { email });
    go("sent");
    if (r.demoLink) setNote(<>Demo: no email is sent. <a className="font-semibold underline" href={r.demoLink}>Open the reset link</a></>);
    else if (!r.emailed) setNote("Demo: no email service is connected, so no email was sent.");
  });

  const back = () => { if (step === "forgot" || step === "sent") go("password"); else { go("start"); if (resetToken) router.replace("/login"); } };
  const field = step === "start" && byPhone ? "Mobile number" : "Email";
  const weak = password.length > 0 && !isStrongPassword(password);

  const chip = (
    <div className="mt-6 flex h-14 items-center justify-between gap-3 rounded-lg bg-beige px-4 text-[16px]">
      <span className="truncate text-body">{email || " "}</span>
      <button type="button" onClick={() => { go("start"); if (resetToken) router.replace("/login"); }} className="font-semibold text-ink">Edit</button>
    </div>
  );
  const heading = (title: string, text: ReactNode) => (
    <><h1 className="mt-6 text-[18px] font-medium leading-7 text-body">{title}</h1><p className="mt-1 text-[16px] leading-6 text-muted">{text}</p></>
  );

  return (
    <main className="relative min-h-screen">
      <AuthBackdrop soft={step === "start"} />
      <div className="relative flex justify-center px-4 pb-20 pt-4" style={{ paddingTop: `max(16px, calc(50vh - ${step === "start" && byPhone ? 218 : RISE[step]}px))` }}>
        <div className="w-full max-w-[560px] rounded-[24px] border border-line bg-white shadow-card">
          {step === "start" ? (
            <>
              <form noValidate className="px-6 pb-8 pt-8 sm:px-12 sm:pt-12" onSubmit={(e) => { e.preventDefault(); void (byPhone ? sendCode() : submitEmail()); }}>
                <div className="checker mx-auto size-[72px] rounded-full" role="img" aria-label="Logo placeholder" />
                <h1 className="mt-6 text-center text-[20px] font-semibold leading-7 text-body">Welcome to Creators.app</h1>
                <p className="mt-1 text-center text-[16px] leading-6 text-muted">Please sign in or sign up below.</p>
                <div className="mt-6 flex justify-between text-[16px] leading-6">
                  <label htmlFor="who" className="font-medium text-body">{field}</label>
                  <button type="button" onClick={() => { setByPhone(!byPhone); setError(""); }} className="flex items-center gap-2 font-medium text-muted">
                    <Icon name={byPhone ? "mail" : "mobile"} size={16} weight={1.6} className="text-body" />{byPhone ? "Use Email" : "Use Mobile Number"}
                  </button>
                </div>
                <div className={`mt-6 ${inputBox(!!error)}`}>
                  {byPhone
                    ? <input key="phone" id="who" type="tel" autoComplete="tel" maxLength={24} placeholder="+91 98765 43210" value={phone} aria-invalid={!!error} aria-describedby="who-error" onChange={(e) => { setPhone(e.target.value); setError(""); }} className={inputText} />
                    : <input key="email" id="who" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" value={email} aria-invalid={!!error} aria-describedby="who-error" onChange={(e) => { setEmail(e.target.value); setError(""); }} className={inputText} />}
                </div>
                {error && <ErrorLine far id="who-error">{error}</ErrorLine>}
                <FormButton className="mt-6 font-medium" busy={busy === "main"} disabled={!(byPhone ? phone : email).trim()}>{byPhone ? "Send Code" : "Continue with Email"}</FormButton>
              </form>
              {!byPhone && (
                <div className="space-y-3 border-t border-[#f0eeeb] px-6 py-8 sm:px-12 sm:pb-12">
                  {(["Google", "Apple"] as const).map((p) => (
                    <button key={p} type="button" disabled={!!busy} onClick={() => run(p, async () => enter(await api<Next>("auth/demo", "POST")))} title="Opens the demo account" className="flex h-[42px] w-full items-center justify-center gap-[10px] rounded-xl border border-line bg-[#fafaf8] text-[16px] font-medium text-body hover:bg-beige">
                      {busy === p ? <Spinner /> : p === "Google" ? <GoogleLogo /> : <AppleLogo />}Sign in with {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <form noValidate className="p-6 sm:p-12" onSubmit={(e) => {
              e.preventDefault();
              if (step === "password") void run("main", async () => enter(await api<Next>("auth/login", "POST", { email, password })));
              if (step === "create") void run("main", async () => enter(await api<Next>("auth/signup", "POST", { email, password })));
              if (step === "newPassword") void run("main", async () => enter(await api<Next>("auth/reset", "POST", { token: resetToken, password })));
              if (step === "code") void run("main", async () => enter(await api<Next>("auth/otp/verify", "POST", { phone, code })));
              if (step === "forgot") void sendReset();
              if (step === "sent") go("password");
            }}>
              <button type="button" onClick={back} aria-label="Back" className="-m-2 block p-2 text-muted"><Icon name="arrowLeft" size={16} /></button>
              {step !== "code" && chip}

              {step === "password" && <>
                {heading("Enter your password", "Welcome back! Enter your password to continue.")}
                <div className="mt-6"><PasswordInput value={password} onChange={(v) => { setPassword(v); setError(""); }} placeholder="Enter your password" bad={!!error} describedBy="pw-error" auto="current-password" /></div>
                {error && <ErrorLine id="pw-error">{error}</ErrorLine>}
                <div className="mt-2 text-right"><button type="button" onClick={() => go("forgot")} className="text-[16px] font-semibold leading-6 text-ink">Forgot password?</button></div>
                <FormButton className="mt-6 font-medium" busy={busy === "main"} disabled={!password}>Log In</FormButton>
              </>}

              {(step === "create" || step === "newPassword") && <>
                {step === "create" ? heading("Create a password", "You're creating a new Creators.app account.") : heading("Create a new password", "Choose a new password for your account.")}
                <div className="mt-6"><PasswordInput value={password} onChange={(v) => { setPassword(v); setError(""); }} placeholder="Create a password" bad={weak || !!error} describedBy="pw-hint" auto="new-password" /></div>
                {weak || error ? <ErrorLine id="pw-hint">{error || RULE}</ErrorLine> : <p id="pw-hint" className="mt-2 text-[12px] leading-[19px] text-muted">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
                <FormButton className="mt-6 font-medium" busy={busy === "main"} disabled={!isStrongPassword(password)}>{step === "create" ? "Create Account" : "Save Password"}</FormButton>
              </>}

              {step === "forgot" && <>
                {heading("Reset your password", "We'll send a reset link to the email above.")}
                {error && <ErrorLine id="reset-error">{error}</ErrorLine>}
                <FormButton className="mt-6 font-medium" busy={busy === "main"}>Send Reset Link</FormButton>
              </>}

              {step === "sent" && <>
                {heading("Check your inbox", <>We&apos;ve sent a password reset link to {email}.</>)}
                <FormButton className="mt-6 font-medium">Back to Log In</FormButton>
                {error && <ErrorLine id="sent-error">{error}</ErrorLine>}
                <p className="mt-6 text-[13px] leading-4 text-muted">Didn&apos;t get it? <button type="button" onClick={() => void sendReset()} disabled={!!busy}>{busy ? "Sending…" : "Resend link"}</button></p>
              </>}

              {step === "code" && <>
                {heading("Enter verification code", `We sent a 6-digit code to ${shownPhone}.`)}
                <div className="mt-6"><CodeInput value={code} onChange={(v) => { setCode(v); setError(""); }} bad={!!error} /></div>
                {error && <ErrorLine far id="code-error">{error}</ErrorLine>}
                <p className="mt-6 text-center text-[12px] leading-4 text-muted">Didn&apos;t get a code? {wait > 0 ? <span className="text-body">Resend in 00:{String(wait).padStart(2, "0")}</span> : <button type="button" onClick={() => void sendCode()} className="font-medium text-body underline">Resend code</button>}</p>
                <FormButton className="mt-6 font-medium" busy={busy === "main"} disabled={code.length < 6}>Verify</FormButton>
              </>}
            </form>
          )}
        </div>
      </div>
      {step === "code" && <DemoNote>Demo: no SMS is sent. Your code is <b>{demoCode}</b></DemoNote>}
      {step === "start" && !byPhone && <DemoNote>Demo account: <b>{DEMO_EMAIL}</b> · <b>{DEMO_PASSWORD}</b>. Google and Apple open it too.</DemoNote>}
      {note && <DemoNote>{note}</DemoNote>}
    </main>
  );
}
