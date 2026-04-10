import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
    title: "AI Academic Advisor - APAAR Demo",
    description: "Mock APAAR + Gemini AI Advisor (Next.js 16 Demo)",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" className={cn("font-sans", geist.variable)}>
        <body className="bg-gray-50 font-sans">{children}</body>
        </html>
    );
}