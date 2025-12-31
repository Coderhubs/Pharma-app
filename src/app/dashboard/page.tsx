import { medicines } from "@/lib/data";
import { InventoryTable } from "@/components/dashboard/inventory-table";

export default function DashboardPage() {
  // In a real app, you'd fetch this data from your API
  const inventoryData = medicines;

  return (
    <div className="space-y-6">
      <InventoryTable initialData={inventoryData} />
    </div>
  );
}
