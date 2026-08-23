import type { ReactNode } from "react";

import { ChatWidget } from "@/components/chat-widget";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <div className="flex-1">{children}</div>
      <Footer />
      <ChatWidget />
    </div>
  );
}
