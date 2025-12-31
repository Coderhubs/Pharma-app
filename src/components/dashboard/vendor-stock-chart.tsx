"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { Medicine } from "@/lib/types"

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


export function VendorStockChart() {
  const [appData, setAppData] = React.useState<AppData>(defaultAppData);
  const [isMounted, setIsMounted] = React.useState(false);
  
  React.useEffect(() => {
    setAppData(getInitialData());
    setIsMounted(true);
  }, []);

  const chartData = React.useMemo(() => {
    if (!isMounted) return [];

    const vendorStock: { [key: string]: number } = {};
    const allItems = Object.values(appData.sheets).flat();
    
    allItems.forEach(item => {
        if (item.vendor && item.requiredQuantity) {
            const quantity = Number(item.requiredQuantity) || 0;
            if (vendorStock[item.vendor]) {
                vendorStock[item.vendor] += quantity;
            } else {
                vendorStock[item.vendor] = quantity;
            }
        }
    });

    return Object.entries(vendorStock)
      .map(([vendor, totalQuantity]) => ({
        vendor,
        totalQuantity,
      }))
      .sort((a, b) => b.totalQuantity - a.totalQuantity);
  }, [appData, isMounted]);

  const chartConfig = {
    totalQuantity: {
      label: "Total Quantity",
      color: "hsl(var(--chart-1))",
    },
  } satisfies React.ComponentProps<typeof ChartContainer>["config"]

  if (!isMounted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Vendor Stock Scale</CardTitle>
          <CardDescription>Aggregated required quantity by vendor</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] w-full animate-pulse rounded-lg bg-muted" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vendor Stock Scale</CardTitle>
        <CardDescription>
          Aggregated required quantity by vendor across all sheets
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
          <BarChart
            data={chartData}
            margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
            accessibilityLayer
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="vendor"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 15) + (value.length > 15 ? "..." : "")}
            />
            <YAxis />
            <Tooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar dataKey="totalQuantity" fill="var(--color-totalQuantity)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
