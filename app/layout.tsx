import type { Metadata } from "next";
import "./globals.css";
import "./ultimate.css";
import "./footer-v2.css";
import "./nav-v2-fix.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: { default: "BIT Mesra — Next-generation public website concept", template: "%s | BIT Mesra" },
  description: "A content-complete, accessible and modern public website concept for Birla Institute of Technology, Mesra.",
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body><Header/><main id="main">{children}</main><Footer/></body></html>;
}
