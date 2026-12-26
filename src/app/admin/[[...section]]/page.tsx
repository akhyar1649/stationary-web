import { Dashboard } from "@/features/admin/dashboard";
export const metadata = { title: "Dashboard demo" };
export default async function Page({ params }: { params: Promise<{ section?: string[] }> }) {
  const { section } = await params;
  return <Dashboard section={section?.join("/") || ""} />;
}
