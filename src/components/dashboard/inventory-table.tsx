"use client";

import * as React from "react";
import * as xlsx from "xlsx";
import {
  Download,
  FilePenLine,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import {
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";

import type { Medicine } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type VendorMap = { [medicineName: string]: string };

type AppData = {
  sheets: { [sheetName: string]: Medicine[] };
  activeSheet: string;
};

const defaultAppData: AppData = { sheets: { 'Sheet 1': [] }, activeSheet: 'Sheet 1' };

const getInitialData = (): AppData => {
    if (typeof window === 'undefined') {
        return defaultAppData;
    }
    const savedData = localStorage.getItem('pharmacyAppData');
    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);
            if (parsedData.sheets && parsedData.activeSheet) {
                return parsedData;
            }
        } catch (e) {
            console.error("Failed to parse app data from localStorage", e);
        }
    }
    return defaultAppData;
};

export function InventoryTable() {
  const { toast } = useToast();
  const [appData, setAppData] = React.useState<AppData>(defaultAppData);
  const [isMounted, setIsMounted] = React.useState(false);
  
  React.useEffect(() => {
    setAppData(getInitialData());
    setIsMounted(true);
  }, []);

  const activeSheetData = appData.sheets[appData.activeSheet] || [];

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [selectedMedicine, setSelectedMedicine] = React.useState<Medicine | undefined>(undefined);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const vendorMap: VendorMap = React.useMemo(() => {
    const newVendorMap: VendorMap = {};
    Object.values(appData.sheets).flat().forEach(medicine => {
        if (medicine.name && medicine.vendor) {
            newVendorMap[medicine.name.toLowerCase()] = medicine.vendor;
        }
    });
    return newVendorMap;
  }, [appData.sheets]);


  React.useEffect(() => {
    if (isMounted) {
        localStorage.setItem('pharmacyAppData', JSON.stringify(appData));
    }
  }, [appData, isMounted]);

  const updateActiveSheetData = (newData: Medicine[] | ((d: Medicine[]) => Medicine[])) => {
    setAppData(prevData => {
        const newSheetData = typeof newData === 'function' ? newData(prevData.sheets[prevData.activeSheet] || []) : newData;
        return {
            ...prevData,
            sheets: {
                ...prevData.sheets,
                [prevData.activeSheet]: newSheetData
            }
        };
    });
  };

  const handleEdit = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setIsFormOpen(true);
  };
  
  const handleAdd = () => {
    setSelectedMedicine(undefined);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    updateActiveSheetData(prevData => prevData.filter(item => item.id !== id));
    toast({
      title: "Success",
      description: `Medicine item has been deleted.`,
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

          const importedMedicines: Medicine[] = json.map((row, index) => {
            return {
                id: (row['Sr No'] || `IMPORT_${Date.now()}_${index}`).toString(),
                name: row['Item Name / Description'] || '',
                description: row['Description'] || '',
                vendor: row['Vendor Name'] || '',
                requiredQuantity: row['Required Quantity'] || '',
                urgency: row['Urgency'] || 'Normal',
                remarks: row['Remarks'] || '',
            };
          });

          updateActiveSheetData(importedMedicines);

          toast({
            title: "Import Successful",
            description: `${importedMedicines.length} medicine(s) have been imported into ${appData.activeSheet}.`,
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
    if(event.target) {
        event.target.value = "";
    }
  };

  const handleExport = () => {
    const tableData = table.getFilteredRowModel().rows.map(row => row.original);
    if(tableData.length === 0) {
        toast({
            variant: "destructive",
            title: "Export Failed",
            description: "There is no data to export."
        });
        return;
    }
    const worksheet = xlsx.utils.json_to_sheet(tableData);
    const csv = xlsx.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${appData.activeSheet}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
        title: "Export Successful",
        description: `Your ${appData.activeSheet} has been exported as a CSV file.`
    });
  };

  const handleSave = (medicine: Medicine) => {
    if (selectedMedicine) {
      updateActiveSheetData(prevData => prevData.map(item => item.id === medicine.id ? medicine : item));
    } else {
      const newMedicine = { ...medicine, id: `NEW_${Date.now()}` };
      updateActiveSheetData(prevData => [newMedicine, ...prevData]);
    }
  };

  const handleNewSheet = () => {
    const newSheetName = `Sheet ${Object.keys(appData.sheets).length + 1}`;
    setAppData(prev => ({
        ...prev,
        sheets: {
            ...prev.sheets,
            [newSheetName]: []
        },
        activeSheet: newSheetName
    }));
  };

  const handleActiveSheetChange = (sheetName: string) => {
    setAppData(prev => ({ ...prev, activeSheet: sheetName }));
    table.setGlobalFilter(''); // Reset search on sheet change
  };
  
  const columns = React.useMemo<ColumnDef<Medicine, any>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'Sr No',
        cell: info => info.row.index + 1,
        size: 60,
      },
      {
        accessorKey: 'name',
        header: 'Item Name / Description',
        size: 250,
      },
      {
        accessorKey: 'vendor',
        header: 'Vendor Name',
        size: 200,
      },
      {
        accessorKey: 'requiredQuantity',
        header: 'Required Quantity',
        size: 150,
      },
      {
        accessorKey: 'urgency',
        header: 'Urgency',
        size: 120,
      },
      {
        accessorKey: 'remarks',
        header: 'Remarks',
        size: 250,
      },
      {
        id: 'actions',
        size: 80,
        cell: ({ row }) => {
          const item = row.original;
          return (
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
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Delete</span>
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
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  
  const table = useReactTable({
    data: activeSheetData,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
  });

  const tableContainerRef = React.useRef<HTMLDivElement>(null);
  const { rows } = table.getRowModel();
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    estimateSize: () => 65, // Adjust this to your average row height
    getScrollElement: () => tableContainerRef.current,
    measureElement:
      typeof window !== 'undefined' &&
      navigator.userAgent.indexOf('Firefox') === -1
        ? element => element?.getBoundingClientRect().height
        : undefined,
  });

  const allVendors = React.useMemo(() => [...new Set(Object.values(appData.sheets).flat().map(item => item.vendor).filter(Boolean))], [appData.sheets]);
  const allMedicineNames = React.useMemo(() => [...new Set(Object.values(appData.sheets).flat().map(item => item.name).filter(Boolean))], [appData.sheets]);

  if (!isMounted) {
    return null; // or a loading skeleton
  }

  return (
    <>
      <Card>
        <CardHeader>
           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <Tabs value={appData.activeSheet} onValueChange={handleActiveSheetChange} className="w-full">
                    <div className="flex items-center gap-2">
                        <TabsList>
                            {Object.keys(appData.sheets).map(sheetName => (
                                <TabsTrigger key={sheetName} value={sheetName}>{sheetName}</TabsTrigger>
                            ))}
                        </TabsList>
                        <Button variant="outline" size="sm" onClick={handleNewSheet}><Plus className="mr-1 h-4 w-4"/> New Sheet</Button>
                    </div>
                </Tabs>
            </div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pt-4">
            <div className="relative flex-1 md:grow-0">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search all columns..."
                className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                value={globalFilter}
                onChange={(e) => {
                  setGlobalFilter(e.target.value);
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleImportClick}>
                <Upload className="mr-2 h-4 w-4" /> Import Excel
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".xlsx, .xls" />
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> Export CSV
              </Button>
              <Button onClick={handleAdd}>
                <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div ref={tableContainerRef} className="relative h-[60vh] overflow-auto">
            <Table className="grid">
              <TableHeader className="sticky top-0 bg-card z-10 grid">
                {table.getHeaderGroups().map(headerGroup => (
                  <TableRow key={headerGroup.id} className="flex w-full">
                    {headerGroup.headers.map(header => (
                      <TableHead key={header.id} style={{ width: header.getSize() }} className="flex">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody
                className="relative grid"
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                }}
              >
                {rowVirtualizer.getVirtualItems().length > 0 ? (
                  rowVirtualizer.getVirtualItems().map(virtualRow => {
                    const row = rows[virtualRow.index];
                    return (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                        style={{
                          transform: `translateY(${virtualRow.start}px)`,
                        }}
                        className="absolute flex w-full"
                      >
                        {row.getVisibleCells().map(cell => (
                          <TableCell key={cell.id} style={{ width: cell.column.getSize() }} className="flex">
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      No results found. Import an Excel file or add an item to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <MedicineFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        medicine={selectedMedicine}
        vendorMap={vendorMap}
        onSave={handleSave}
        vendors={allVendors}
        medicineNames={allMedicineNames}
      />
    </>
  );
}
