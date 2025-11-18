'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, getProfile } from '@/lib/supabase/auth';
import { AthleteDashboard } from '@/components/dashboard/AthleteDashboard';
import { CoachDashboard } from '@/components/dashboard/CoachDashboard';
import { MobileNav } from '@/components/MobileNav';
import { Activity, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOut } from '@/lib/supabase/auth';
import Link from 'next/link';
import type { Profile } from '@/lib/supabase/client';

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const userProfile = await getProfile(user.id);
      if (userProfile) {
        setProfile(userProfile);
      }
    } catch (error) {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Activity className="w-16 h-16 text-primary animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <Activity className="w-8 h-8 text-primary" />
              <div>
                <span className="text-xl font-bold text-primary">Cacique Runner</span>
                <div className="h-1 bg-accent rounded-full w-3/4"></div>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <p className="font-semibold">{profile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {profile.role === 'athlete' ? 'Corredor' : 'Entrenador'}
                </p>
              </div>
              <Link href="/profile">
                <Button variant="ghost" size="sm" className="hidden md:flex">
                  Perfil
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="text-destructive hover:text-destructive hidden md:flex"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Salir
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="pb-20 md:pb-8">
        {profile.role === 'athlete' ? (
          <AthleteDashboard profile={profile} />
        ) : (
          <CoachDashboard profile={profile} />
        )}
      </main>

      <MobileNav />
    </div>
  );
}
