'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Activity } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <Activity className="w-8 h-8 text-primary" />
            <div>
              <span className="text-xl font-bold text-primary">Cacique Runner</span>
              <div className="h-1 bg-accent rounded-full w-3/4"></div>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-4">
            <Link href="/#features" className="text-foreground hover:text-primary transition-colors">
              Características
            </Link>
            <Link href="/#coaches" className="text-foreground hover:text-primary transition-colors">
              Entrenadores
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            <Link href="/login">
              <Button variant="ghost" className="hover:bg-primary/10">
                Ingresar
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-primary hover:bg-accent hover:text-foreground transition-all">
                Únete Ahora
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
