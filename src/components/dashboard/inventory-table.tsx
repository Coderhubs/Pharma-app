"use client";

import * as React from "react";
import * as xlsx from "xlsx";
import {
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";

import type { Medicine } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { MedicineFormDialog } from "./medicine-form-dialog";
import { Badge } from "../ui/badge";

const ITEMS_PER_PAGE = 8;

type VendorMap = { [medicineName: string]: string };

export function InventoryTable({ initialData }: { initialData: Medicine[] }) {
  const { toast } = useToast();
  const [inventoryData, setInventoryData] = React.useState<Medicine[]>(initialData);
  const [search, setSearch] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedMedicine, setSelectedMedicine] = React.useState<Medicine | undefined>(undefined);
  const [vendorMap, setVendorMap] = React.useState<VendorMap>({});
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const filteredData = inventoryData.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.vendor.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleEdit = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setIsFormOpen(true);
  };
  
  const handleAdd = () => {
    setSelectedMedicine(undefined);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    setInventoryData(prevData => prevData.filter(item => item.id !== id));
    toast({
      title: "Success",
      description: `Medicine with ID ${id} has been deleted.`,
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = xlsx.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json = xlsx.utils.sheet_to_json<any>(worksheet);

          const newVendorMap: VendorMap = {};
          const importedMedicines: Medicine[] = json.map((row, index) => {
            if (row.name && row.vendor) {
              newVendorMap[row.name.toLowerCase()] = row.vendor;
            }
            return {
                id: row.id || `MED_IMPORT_${Date.now()}_${index}`,
                name: row.name || 'N/A',
                description: row.description || '',
                vendor: row.vendor || 'N/A',
                quantity: !isNaN(Number(row.quantity)) ? Number(row.quantity) : 0,
                price: !isNaN(Number(row.price)) ? Number(row.price) : 0,
                expiryDate: row.expiryDate instanceof Date ? row.expiryDate.toISOString().split('T')[0] : (row.expiryDate || 'N/A'),
            };
          });

          setInventoryData(importedMedicines);
          setVendorMap(prevMap => ({ ...prevMap, ...newVendorMap }));
          setCurrentPage(1);

          toast({
            title: "Import Successful",
            description: `${importedMedicines.length} medicine(s) have been imported from the Excel file.`,
          });
        } catch (error) {
          console.error("Error parsing Excel file:", error);
          toast({
            variant: "destructive",
            title: "Import Error",
            description: "Could not read or parse the Excel file. Please check the format.",
          });
        }
      };
      reader.readAsArrayBuffer(file);
    }
    // Reset file input to allow re-uploading the same file
    if(event.target) {
        event.target.value = "";
    }
  };

  const handleSave = (medicine: Medicine) => {
    if (selectedMedicine) {
      // Edit
      setInventoryData(prevData => prevData.map(item => item.id === medicine.id ? medicine : item));
    } else {
      // Add
      const newMedicine = { ...medicine, id: `MED${Date.now()}` };
      setInventoryData(prevData => [newMedicine, ...prevData]);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 md:grow-0">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name, vendor..."
                className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleImportClick}>
                <Upload className="mr-2 h-4 w-4" /> Import Excel
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".xlsx, .xls" />
              <Button onClick={handleAdd}>
                <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Vendor</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right hidden md:table-cell">Price</TableHead>
                  <TableHead className="hidden lg:table-cell">Expiry Date</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="hidden md:table-cell">{item.vendor}</TableCell>
                      <TableCell className="text-right">
                        {item.quantity < 100 ? (
                          <Badge variant={item.quantity <= 0 ? "destructive" : "secondary"}>{item.quantity}</Badge>
                        ) : (
                          item.quantity
                        )}
                      </TableCell>
                      <TableCell className="text-right hidden md:table-cell">
                        ${item.price.toFixed(2)}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{item.expiryDate}</TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-haspopup="true"
                                size="icon"
                                variant="ghost"
                              >
                                <MoreVertical className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => handleEdit(item)}>
                                <FilePenLine className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                                    <span className="text-destructive">Delete</span>
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This action cannot be undone. This will permanently delete the item "{item.name}".
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(item.id)}>
                                      Continue
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between pt-4">
            <div className="text-xs text-muted-foreground">
              Page {totalPages > 0 ? currentPage : 0} of {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages || totalPages === 0}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <MedicineFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        medicine={selectedMedicine}
        vendorMap={vendorMap}
        onSave={handleSave}
      />
    </>
  );
}
