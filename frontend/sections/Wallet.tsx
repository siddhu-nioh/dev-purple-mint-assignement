"use client";
import { useState } from "react";
import { Btn, CloseButton, Overlay } from "@/frontend/components/ui";
import { useDemo } from "@/frontend/dashboard/Demo";
import { rupees } from "@/frontend/format";
import { earned, MONEY } from "@/frontend/sample/data";
import { useSaved } from "@/frontend/sample/useSaved";
import { card, field, Page, shortDate, Stat, Tabs } from "./parts";

export function Wallet() {
  const [money, save] = useSaved("money", MONEY);
  const { toast } = useDemo();
  const [show, setShow] = useState<"all" | "in" | "out">("all");
  const [amount, setAmount] = useState<string | null>(null);
  const [error, setError] = useState("");
  const balance = money.reduce((n, m) => n + m.amount, 0);
  const list = money.filter((m) => show === "all" || (show === "in") === (m.amount > 0));
  const withdraw = () => {
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 500) return setError("Enter a whole amount of ₹500 or more.");
    if (n > balance) return setError(`You have ${rupees(balance)} to withdraw.`);
    save((all) => [{ id: `m${Date.now()}`, date: "2026-10-05", label: "Payout to bank", detail: "Account ending 4821", amount: -n }, ...all]);
    setAmount(null); toast(`${rupees(n)} withdrawn · demo only, no real money moves`);
  };
  const download = () => {
    const rows = [["Date", "Item", "Detail", "Amount (INR)"], ...list.map((m) => [m.date, m.label, m.detail, m.amount])].map((r) => r.map((c) => `"${c}"`).join(",")).join("\r\n");
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([`\uFEFF${rows}`], { type: "text/csv" }));
    a.href = url; a.download = "earnings.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <Page title="Wallet & Earnings" sub="What you’ve earned, what’s been paid out and what’s left.">
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-[14px] bg-ink p-5 text-white sm:p-6"><div><h2 className="text-[13px] text-white/75">Ready to withdraw</h2><p className="mt-1 text-[34px] font-semibold leading-10 tracking-[-0.03em]">{rupees(balance)}</p></div><button type="button" disabled={balance < 500} onClick={() => { setError(""); setAmount(String(balance)); }} className="h-10 rounded-[10px] bg-white px-5 text-[14px] font-semibold text-ink hover:bg-soft disabled:opacity-60">Withdraw</button></section>
        <Stat label="Earned in October" value={rupees(earned(money, "2026-10"))} note="So far this month" />
        <Stat label="Earned in September" value={rupees(earned(money, "2026-09"))} note="Full month" />
      </div>
      <section className={`${card} mt-5 overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:px-6"><h2 className="text-[16px] font-semibold">Activity</h2><div className="flex flex-wrap items-center gap-3"><Tabs label="Show" value={show} onChange={setShow} items={[["all", "All"], ["in", "Earnings"], ["out", "Payouts"]]} /><Btn look="line" onClick={download} className="h-10 rounded-[10px] px-4 text-[13px]">Download CSV</Btn></div></div>
        <ul className="divide-y divide-line">{list.map((m) => <li key={m.id} className="flex items-center gap-4 px-4 py-4 text-[14px] sm:px-6"><span className="w-12 shrink-0 text-[13px] text-muted">{shortDate(m.date)}</span><span className="min-w-0 flex-1"><span className="block font-medium">{m.label}</span><span className="text-[13px] text-muted">{m.detail}</span></span><span className={`whitespace-nowrap font-semibold tabular-nums ${m.amount > 0 ? "text-[#166b39]" : ""}`}>{m.amount > 0 ? "+" : "−"}{rupees(Math.abs(m.amount))}</span></li>)}</ul>
      </section>
      {amount !== null && <Overlay label="Withdraw money" onClose={() => setAmount(null)} className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-pop">
        <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">Withdraw money</h2><CloseButton onClick={() => setAmount(null)} /></div>
        <form onSubmit={(e) => { e.preventDefault(); withdraw(); }} noValidate><p className="mt-2 text-[14px] text-muted">To the account ending 4821. This is a demo, so no real money moves.</p><label htmlFor="amount" className="mt-5 block text-[13px] font-medium">Amount (₹)</label><input id="amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 7))} className={`${field} mt-2 h-12 text-[18px] font-semibold`} />{error && <p role="alert" className="mt-2 text-[13px] text-danger">{error}</p>}
          <div className="mt-5 grid grid-cols-2 gap-3"><Btn look="line" onClick={() => setAmount(null)} className="h-11 rounded-[10px] text-[14px]">Cancel</Btn><Btn type="submit" className="h-11 rounded-[10px] text-[14px]">Withdraw</Btn></div></form></Overlay>}
    </Page>
  );
}
