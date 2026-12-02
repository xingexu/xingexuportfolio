import type { Metadata } from "next";
import { greeting } from "@/lib/midnight-ascii";

export const metadata: Metadata = {
  title: "hey, i'm zinger",
  alternates: { canonical: "/home" },
  openGraph: { url: "/home" },
};

export default function Page() {
  return (
    <div className="midnight-home">
      <h1 className="ascii-greeting">{greeting}</h1>
      <div className="han-wordmark" lang="zh-Hans">徐新格</div>
    </div>
  );
}
