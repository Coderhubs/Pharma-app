import { InventoryTable } from "@/components/dashboard/inventory-table";
import { ReportGenerator } from "@/components/dashboard/report-generator";
import { VendorStockChart } from "@/components/dashboard/vendor-stock-chart";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <VendorStockChart />
      <InventoryTable />
    </div>
  );
}
