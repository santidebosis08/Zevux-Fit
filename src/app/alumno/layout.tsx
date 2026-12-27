import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSidebar from "@/components/StudentSidebar";

export const dynamic = "force-dynamic";

export default async function AlumnoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) redirect("/login?error=no_profile");
  if (profile.role === "trainer") redirect("/campus");
  if (profile.role !== "student") redirect("/login?error=invalid_role");

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100">
      <StudentSidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
