import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { Analytics } from "@/frontend/sections/Analytics";
import { Automation } from "@/frontend/sections/Automation";
import { Brands } from "@/frontend/sections/Brands";
import { Learn } from "@/frontend/sections/Learn";
import { Messages } from "@/frontend/sections/Messages";
import { Scheduling } from "@/frontend/sections/Scheduling";
import { Wallet } from "@/frontend/sections/Wallet";

/** Menu items the design names but does not draw. They run on sample data kept in the browser. */
const SECTIONS: Record<string, [string, ComponentType]> = {
  messages: ["Messages", Messages], analytics: ["Analytics", Analytics], brands: ["Brands & Work", Brands], "dm-automation": ["DM Automation", Automation],
  scheduling: ["Scheduling Posts", Scheduling], wallet: ["Wallet & Earnings", Wallet], learn: ["Learn & Earn", Learn],
};
type Props = { params: Promise<{ section: string }> };
const find = async (params: Props["params"]) => { const { section } = await params; return Object.hasOwn(SECTIONS, section) ? SECTIONS[section] : null; };

export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: (await find(params))?.[0] }; }
export default async function SectionPage({ params }: Props) {
  const View = (await find(params))?.[1] ?? notFound();
  return <View />;
}
