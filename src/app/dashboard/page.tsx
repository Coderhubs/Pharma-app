import { InventoryTable } from "@/components/dashboard/inventory-table";
import { ReportGenerator } from "@/components/dashboard/report-generator";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <InventoryTable />
      <div className="pt-6">
        <ReportGenerator />
      </div>
    </div>
  );
}
