import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TrainerSidebar from "@/components/TrainerSidebar";

export const dynamic = "force-dynamic";

export default async function CampusLayout({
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
  if (profile.role === "student") redirect("/alumno");
  if (profile.role !== "trainer") redirect("/login?error=invalid_role");

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100">
      <TrainerSidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
