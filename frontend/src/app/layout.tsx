import type { ReactNode } from "react";
import EligibilityModal from "../components/EligibilityModal";
import MockOtpPopup from "../components/MockOtpPopup";
import Shell from "../components/Shell";
import "./globals.css";
import "./site.css";

export const metadata = { title: "SND FINSERV", description: "Your Trust, Our Financial Solution." };

const theme = `try{document.documentElement.dataset.theme=localStorage.getItem("sndfinserv-theme")||"light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" />
      </head>
      <body><Shell>{children}</Shell><EligibilityModal /><MockOtpPopup /></body>
    </html>
  );
}
