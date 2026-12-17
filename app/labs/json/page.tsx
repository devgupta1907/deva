import type { Metadata } from "next";
import JsonWorkbench from "@/components/labs/JsonWorkbench";

export const metadata: Metadata = {
  title: "Smart JSON Workbench",
  description:
    "Recursively unescape stringified JSON, pretty-print, minify, and sort keys locally in your browser.",
};

export default function JsonWorkbenchPage() {
  return <JsonWorkbench />;
}