import { DashboardTabs } from "../components/DashboardTabs";
import PortalHeader from "@/components/PortalHeader";

export default function CloudflareDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="portal-dark-shell w-full flex flex-col">
      <div className="w-full max-w-5xl mx-auto px-4 pt-6">
        <PortalHeader activePath="/dashboard" />
        <div className="mt-6"><DashboardTabs /></div>
      </div>
      {children}
    </div>
  );
}
