import type { Metadata } from "next";
import CommandCenter from "./command-center";

export const metadata: Metadata = {
  title: "Commercial Intelligence Demo | LHEO Global Energy",
  robots: { index: false, follow: false },
};

export default function DemoPage() {
  return <CommandCenter />;
}
