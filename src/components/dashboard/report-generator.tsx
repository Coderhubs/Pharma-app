"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useActionState } from "react";
import { z } from "zod";
import { Bot, Sparkles, FileText, Loader2 } from "lucide-react";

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
import React from "react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  salesData: z.string().min(10, {
    message: "Sales data must be provided.",
  }),
  reportType: z.enum(["low-stock", "vendor-summary", "product-trends"]),
});

const exampleSalesData = JSON.stringify(
  [
    { medicineName: 'Paracetamol 500mg', quantitySold: 120, date: '2024-05-01' },
    { medicineName: 'Ibuprofen 200mg', quantitySold: 80, date: '2024-05-01' },
    { medicineName: 'Amoxicillin 250mg', quantitySold: 30, date: '2024-05-02' },
    { medicineName: 'Vitamin D3 1000IU', quantitySold: 200, date: '2024-05-03' },
    { medicineName: 'Cetirizine 10mg', quantitySold: 5, date: '2024-05-04' },
  ],
  null,
  2
);

type ActionState = {
    data: GenerateDemandReportOutput | null;
    error: string | null;
}

export function ReportGenerator() {
  const { toast } = useToast();
  const [generatedReport, setGeneratedReport] = React.useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      salesData: exampleSalesData,
      reportType: "product-trends",
    },
  });

  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    async (previousState, formData) => {
      const values = {
        salesData: formData.get('salesData') as string,
        reportType: formData.get('reportType') as "low-stock" | "vendor-summary" | "product-trends",
      };
      
      const validation = formSchema.safeParse(values);
      if (!validation.success) {
        // This is a simple way to show validation errors.
        // A more robust solution might involve mapping errors to form fields.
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
                    <FormLabel>Sales Data (JSON)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Paste your sales data here"
                        className="h-48 font-code text-xs"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide sales data including medicine name, quantity, and date.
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
              <Button type="submit" className="w-full font-bold" disabled={isPending}>
                {isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                ) : (
                    <><Sparkles className="mr-2 h-4 w-4" /> Generate Report</>
                )}
              </Button>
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
