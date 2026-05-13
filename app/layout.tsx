import { Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import QueryClientWrapper from "@/components/providers/QueryClientWrapper"
import { Toaster } from "@/components/ui/sonner"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { TooltipProvider } from "@/components/ui/tooltip"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body className="min-h-svh">
        <ThemeProvider>
          <QueryClientWrapper>
            <TooltipProvider>
              <div className="flex min-h-svh flex-col">{children}</div>
            </TooltipProvider>
            <Toaster />
            <ReactQueryDevtools initialIsOpen={false} />
          </QueryClientWrapper>
        </ThemeProvider>
      </body>
    </html>
  )
}
