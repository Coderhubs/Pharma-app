"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import type { Medicine } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  id: z.string(),
  name: z.string().min(3, "Name must be at least 3 characters."),
  description: z.string().optional(),
  vendor: z.string().min(2, "Vendor is required."),
  requiredQuantity: z.union([z.string(), z.number()]).optional(),
  urgency: z.string().optional(),
  remarks: z.string().optional(),
});

type MedicineFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medicine?: Medicine;
  vendorMap?: { [medicineName: string]: string };
  onSave: (medicine: Medicine) => void;
  vendors: string[];
  medicineNames: string[];
};

export function MedicineFormDialog({
  open,
  onOpenChange,
  medicine,
  vendorMap = {},
  onSave,
  vendors = [],
  medicineNames = [],
}: MedicineFormDialogProps) {
  const { toast } = useToast();
  const isEditMode = !!medicine;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      name: "",
      description: "",
      vendor: "",
      requiredQuantity: "",
      urgency: "Normal",
      remarks: "",
    },
  });

  const watchedName = form.watch("name");

  React.useEffect(() => {
    if (watchedName && vendorMap[watchedName.toLowerCase()]) {
      form.setValue("vendor", vendorMap[watchedName.toLowerCase()]);
    }
  }, [watchedName, vendorMap, form]);

  React.useEffect(() => {
    if (open) {
      if (medicine) {
        form.reset({
          id: medicine.id,
          name: medicine.name,
          description: medicine.description,
          vendor: medicine.vendor,
          requiredQuantity: medicine.requiredQuantity,
          urgency: medicine.urgency,
          remarks: medicine.remarks,
        });
      } else {
        form.reset({
          id: "",
          name: "",
          description: "",
          vendor: "",
          requiredQuantity: "",
          urgency: "Normal",
          remarks: "",
        });
      }
    }
  }, [medicine, open, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const dataToSave = {
      ...values,
      requiredQuantity: values.requiredQuantity || "",
      urgency: values.urgency || "Normal",
      remarks: values.remarks || "",
    };
    onSave(dataToSave);
    toast({
      title: `Success: ${isEditMode ? "Updated" : "Created"}`,
      description: `Medicine "${values.name}" has been successfully ${
        isEditMode ? "updated" : "added"
      }.`,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-headline">
            {isEditMode ? "Edit Item" : "Add New Item"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? `Editing details for ${medicine?.name}.`
              : "Fill in the details for the new item."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <div>
                      <Input
                        placeholder="e.g., Paracetamol 500mg"
                        {...field}
                        list="medicine-names"
                      />
                      <datalist id="medicine-names">
                        {medicineNames.map((name) => (
                          <option key={name} value={name} />
                        ))}
                      </datalist>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Pain relief and fever reducer"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="vendor"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Vendor Name</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? vendors.find(
                                (vendor) =>
                                  vendor.toLowerCase() ===
                                  field.value.toLowerCase()
                              ) || field.value
                            : "Select or type a vendor"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[415px] p-0">
                      <Command>
                        <CommandInput
                          placeholder="Search vendor or add new..."
                          onValueChange={(value) => {
                            field.onChange(value);
                          }}
                          defaultValue={field.value}
                        />
                        <CommandList>
                           <CommandEmpty>No vendor found. Type to add a new one.</CommandEmpty>
                           <CommandGroup>
                            {vendors.map((vendor) => (
                              <CommandItem
                                value={vendor}
                                key={vendor}
                                onSelect={() => {
                                  form.setValue("vendor", vendor);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    vendor === field.value
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {vendor}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="requiredQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Required Quantity</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="urgency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Urgency</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
