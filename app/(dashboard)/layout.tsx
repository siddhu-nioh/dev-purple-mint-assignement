import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSession, toProfile } from "@/backend/session";
import { DemoProvider } from "@/frontend/dashboard/Demo";
import { Sidebar } from "@/frontend/dashboard/Sidebar";
import { isMoment } from "@/shared/moments";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!s.user.username) redirect("/onboarding/profile");
  const moment = (await cookies()).get("demo_moment")?.value;
  return (
    <DemoProvider initial={isMoment(moment) ? moment : "before"}>
      <Sidebar profile={toProfile(s)} />
      <div className="lg:pl-[266px]">{children}</div>
    </DemoProvider>
  );
}
