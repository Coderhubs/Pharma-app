"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Medicine } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import React from "react";

const formSchema = z.object({
  id: z.string(),
  name: z.string().min(3, "Name must be at least 3 characters."),
  description: z.string().optional(),
  vendor: z.string().min(2, "Vendor is required."),
  quantity: z.coerce.number().int().positive("Quantity must be a positive number."),
  price: z.coerce.number().positive("Price must be a positive number."),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expiry date must be in YYYY-MM-DD format."),
});

type MedicineFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medicine?: Medicine;
  vendorMap?: { [medicineName: string]: string };
  onSave: (medicine: Medicine) => void;
};

export function MedicineFormDialog({ open, onOpenChange, medicine, vendorMap = {}, onSave }: MedicineFormDialogProps) {
  const { toast } = useToast();
  const isEditMode = !!medicine;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      name: "",
      description: "",
      vendor: "",
      quantity: 0,
      price: 0,
      expiryDate: "",
    }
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
          quantity: medicine.quantity,
          price: medicine.price,
          expiryDate: medicine.expiryDate,
        });
      } else {
        form.reset({
          id: "",
          name: "",
          description: "",
          vendor: "",
          quantity: 0,
          price: 0,
          expiryDate: new Date().toISOString().split('T')[0],
        });
      }
    }
  }, [medicine, open, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    onSave(values);
    toast({
      title: `Success: ${isEditMode ? 'Updated' : 'Created'}`,
      description: `Medicine "${values.name}" has been successfully ${isEditMode ? 'updated' : 'added'}.`,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="font-headline">{isEditMode ? "Edit Medicine" : "Add New Medicine"}</DialogTitle>
          <DialogDescription>
            {isEditMode ? `Editing details for ${medicine?.name}.` : 'Fill in the details for the new item.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Paracetamol 500mg" {...field} />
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
                    <Textarea placeholder="e.g., Pain relief and fever reducer" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="vendor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vendor</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Pharma Inc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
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
