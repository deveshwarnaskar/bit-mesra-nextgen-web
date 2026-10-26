import type { Metadata } from "next";
import "./globals.css";
import "./ultimate.css";
import "./footer-v2.css";
import "./nav-v2-fix.css";
import "./visual-v9.css";
import "./spatial-pillars.css";
import "./opening-slideshow.css";
import "./aurora-background.css";
import "./gallery-v14.css";
import "./campus-video-v15.css";
import "./hero-nav-v16.css";
import "./compact-research-v24.css";
import "./balanced-density-v25.css";
import "./compact-scale-v27.css";
import "./campus-backdrop-v29.css";
import "./blue-sections-aura-v30.css";
import "./open-happenings-v36.css";
import "./bit-guide.css";
import "./campus-grid-v39.css";
import "./section-balance-v40.css";
import "./new-prototype-v41.css";
import "./new-welcome-v42.css";
import "./new-layout-v44.css";
import "./welcome-type-v47.css";
import "./welcome-buttons-v48.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BitGuide } from "@/components/BitGuide";

export const metadata: Metadata = {
  title: { default: "BIT Mesra — Next-generation public website concept", template: "%s | BIT Mesra" },
  description: "A content-complete, accessible and visually ambitious public website concept for Birla Institute of Technology, Mesra.",
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body className="v9-body"><Header/><main id="main">{children}</main><Footer/><BitGuide/></body></html>;
}
