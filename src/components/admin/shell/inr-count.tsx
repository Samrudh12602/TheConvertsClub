"use client";

import { CountUp } from "@/components/ui/motion";
import { compactInr } from "@/lib/metrics";

/** A rupee figure that counts up when it appears. */
export const CompactInrCount = ({ value }: { value: number }) => <CountUp value={value} format={compactInr} />;
