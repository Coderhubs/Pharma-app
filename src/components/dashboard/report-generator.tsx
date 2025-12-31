"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useActionState } from "react";
import { z } from "zod";
import { Bot, Sparkles, FileText, Loader2 } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { generateDemandReport, GenerateDemandReportOutput } from "@/ai/flows/generate-demand-report";
import { useToast } from "@/hooks/use-toast";
import type { Medicine } from "@/lib/types";

const formSchema = z.object({
  salesData: z.string().min(10, {
    message: "Sales data must be provided.",
  }),
  reportType: z.enum(["low-stock", "vendor-summary", "product-trends"]),
});

type ActionState = {
    data: GenerateDemandReportOutput | null;
    error: string | null;
}

export function ReportGenerator() {
  const { toast } = useToast();
  const [generatedReport, setGeneratedReport] = React.useState<string | null>(null);

  const getInventoryData = () => {
    if (typeof window === 'undefined') return "[]";
    const savedData = localStorage.getItem('pharmacyAppData');
    if (savedData) {
      try {
        const parsedData: { sheets: { [key: string]: Medicine[] } } = JSON.parse(savedData);
        const allItems = Object.values(parsedData.sheets).flat();
        
        // Adapt the inventory data to something the AI can analyze as "sales".
        // We'll use 'requiredQuantity' as a proxy for sales velocity or demand.
        const salesData = allItems.map(item => ({
            medicineName: item.name,
            requiredQuantity: item.requiredQuantity,
            vendor: item.vendor,
            urgency: item.urgency,
            remarks: item.remarks
        }));

        return JSON.stringify(salesData, null, 2);
      } catch (e) {
        console.error("Failed to parse inventory data from localStorage", e);
        return "[]";
      }
    }
    return "[]";
  };
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      salesData: "", // Will be set in useEffect
      reportType: "product-trends",
    },
  });

  React.useEffect(() => {
    form.setValue('salesData', getInventoryData());
  }, [form]);


  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    async (previousState, formData) => {
      const values = {
        salesData: formData.get('salesData') as string,
        reportType: formData.get('reportType') as "low-stock" | "vendor-summary" | "product-trends",
      };
      
      const validation = formSchema.safeParse(values);
      if (!validation.success) {
        const errorMessage = validation.error.errors.map(e => e.message).join(', ');
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: errorMessage,
        });
        return { data: null, error: errorMessage };
      }

      setGeneratedReport(null);
      try {
        const data = await generateDemandReport(validation.data);
        setGeneratedReport(data.report);
        toast({
          title: "Report Generated!",
          description: "Your demand report is ready.",
        });
        return { data, error: null };
      } catch (error) {
        console.error(error);
        const errorMessage = error instanceof Error ? error.message : "Failed to generate report. Please try again.";
        toast({
            variant: "destructive",
            title: "Error",
            description: errorMessage,
        });
        return { data: null, error: errorMessage };
      }
    },
    { data: null, error: null }
  );
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Bot />
            Demand Report Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form action={formAction} className="space-y-6">
              <FormField
                control={form.control}
                name="salesData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Inventory Data (from all sheets)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Your inventory data will be loaded here..."
                        className="h-48 font-code text-xs"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      This data is automatically loaded from all your inventory sheets.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="reportType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Report Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      name={field.name}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a report type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="product-trends">Product Trends</SelectItem>
                        <SelectItem value="low-stock">Low Stock Summary</SelectItem>
                        <SelectItem value="vendor-summary">Vendor Summary</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <div className="flex items-center gap-4">
                 <Button type="submit" className="w-full font-bold" disabled={isPending}>
                    {isPending ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                    ) : (
                        <><Sparkles className="mr-2 h-4 w-4" /> Generate Report</>
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => form.setValue('salesData', getInventoryData())}>
                    Refresh Data
                  </Button>
               </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <FileText />
            Generated Report
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1">
            {isPending ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                    <p className="font-semibold">AI is analyzing data...</p>
                    <p className="text-sm">This may take a moment.</p>
                </div>
            ) : generatedReport ? (
                <div className="prose prose-sm dark:prose-invert max-w-none bg-muted rounded-lg p-4 h-full overflow-y-auto">
                    <pre className="whitespace-pre-wrap bg-transparent p-0 m-0 font-body text-foreground">{generatedReport}</pre>
                </div>
            ) : (
                <div className="flex items-center justify-center h-full text-center text-muted-foreground border-2 border-dashed rounded-lg">
                    <p>Your generated report will appear here.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
