import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type DashboardMetric = {
  label: string;
  value: number;
  detail: string;
  href: string;
};

export function SectionCards({ metrics }: { metrics: DashboardMetric[] }) {
  return (
    <section
      aria-label="Số liệu cửa hàng"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => (
        <Link
          className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          href={metric.href}
          key={metric.label}
        >
          <Card className="h-full transition-colors group-hover:bg-muted/30">
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums sm:text-3xl">
                {metric.value.toLocaleString("vi-VN")}
              </CardTitle>
            </CardHeader>
            <CardFooter className="justify-between gap-2 text-sm text-muted-foreground">
              <span>{metric.detail}</span>
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-4 shrink-0"
              />
            </CardFooter>
          </Card>
        </Link>
      ))}
    </section>
  );
}
