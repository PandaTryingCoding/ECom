import type { Metadata } from "next";
import { sizeChart } from "@/content/home";

export const metadata: Metadata = { title: "Size guide" };

const measures = ["Bust", "Waist", "Hip"];
const columns = measures.map(
  (label) => sizeChart.top.find((row) => row.label === label)?.values ?? [],
);

export default function SizeGuidePage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-4xl">Size guide</h1>
      <p className="mt-4 text-sm leading-7 text-muted-foreground">
        Measurements are body measurements in inches. Our kurtis and sets have a relaxed fit, so if you
        are between sizes, choose the larger one for comfort through the bust and hips.
      </p>
      <table className="mt-8 w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs tracking-[0.14em] uppercase text-muted-foreground">
            <th className="py-2">Size</th>
            {measures.map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sizeChart.sizes.map((size, i) => (
            <tr key={size} className="border-b">
              <td className="py-3">{size}</td>
              {columns.map((values, column) => (
                <td key={measures[column]} className="py-3">
                  {values[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
