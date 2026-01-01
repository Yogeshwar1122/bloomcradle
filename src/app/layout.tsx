import type { Metadata } from 'next';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppSidebarNav } from '@/components/app-sidebar-nav';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LogoIcon } from '@/components/icons';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { FirebaseClientProvider } from '@/firebase';
import { UserNav } from '@/components/user-nav';


export const metadata: Metadata = {
  title: 'Bloom & Cradle',
  description: 'A supportive companion for pregnancy and postnatal care.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
            <div className="hidden border-r bg-muted/40 md:block">
              <div className="flex h-full max-h-screen flex-col gap-2">
                <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                  <Link href="/" className="flex items-center gap-2 font-semibold">
                    <LogoIcon className="h-8 w-8 text-primary" />
                    <span className="">Bloom & Cradle</span>
                  </Link>
                </div>
                <div className="flex-1">
                  <AppSidebarNav />
                </div>
                <div className="mt-auto p-4">
                  <Card>
                    <CardHeader className="p-2 pt-0 md:p-4">
                      <CardTitle>Need Support?</CardTitle>
                      <CardDescription>
                        Our team is here to help you on your journey.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-2 pt-0 md:p-4 md:pt-0">
                      <Button size="sm" className="w-full">
                        Contact Us
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
            <div className="flex flex-col">
              <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0 md:hidden"
                    >
                      <Menu className="h-5 w-5" />
                      <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="flex flex-col">
                    <nav className="grid gap-2 text-lg font-medium">
                      <Link
                        href="#"
                        className="flex items-center gap-2 text-lg font-semibold mb-4"
                      >
                        <LogoIcon className="h-8 w-8 text-primary" />
                        <span>Bloom & Cradle</span>
                      </Link>
                      <AppSidebarNav isMobile={true}/>
                    </nav>
                  </SheetContent>
                </Sheet>
                <div className="w-full flex-1">
                   <h1 className="font-semibold text-xl md:hidden">Bloom & Cradle</h1>
                </div>
                 <UserNav />
              </header>
              <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                {children}
              </main>
            </div>
          </div>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
