"use client";

import { Ruler } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { sizeChart } from "@/content/home";

function Table({
  title,
  rows,
  unit,
}: {
  title: string;
  rows: { label: string; values: number[] }[];
  unit: "in" | "cm";
}) {
  const show = (value: number) => (unit === "in" ? value : Math.round(value * 2.54));
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold tracking-[0.14em] uppercase">{title}</h3>
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-center text-sm">
          <thead className="bg-secondary text-primary">
            <tr>
              <th className="px-2 py-2 text-left font-medium">Size</th>
              {sizeChart.sizes.map((size) => (
                <th key={size} className="px-2 py-2 font-medium">
                  {size}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t">
                <td className="px-2 py-2 text-left text-muted-foreground">{row.label}</td>
                {row.values.map((value, i) => (
                  <td key={sizeChart.sizes[i]} className="px-2 py-2">
                    {show(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SizeChartDialog() {
  const [unit, setUnit] = useState<"in" | "cm">("in");

  return (
    <Dialog>
      <DialogTrigger
        render={<button type="button" />}
        className="flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-4"
      >
        <Ruler className="size-4" />
        View size chart
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogTitle className="text-base font-medium tracking-[0.12em] uppercase">
          Body measurement
        </DialogTitle>
        <div className="flex w-fit rounded-full border p-0.5 text-xs">
          {(["in", "cm"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setUnit(option)}
              className={cn(
                "rounded-full px-4 py-1.5",
                unit === option ? "bg-primary text-primary-foreground" : "",
              )}
            >
              {option === "in" ? "inch" : "cm"}
            </button>
          ))}
        </div>
        <Table title="Top" rows={sizeChart.top} unit={unit} />
        <Table title="Bottom" rows={sizeChart.bottom} unit={unit} />
        <p className="text-xs text-muted-foreground">
          These measurements are indicative. Actual size may differ slightly.
        </p>
      </DialogContent>
    </Dialog>
  );
}
