'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getAthleteCurrentPlan, getAthleteStats, updateWorkout } from '@/lib/supabase/queries';
import { CheckCircle2, Circle, Calendar, TrendingUp, MapPin, Clock } from 'lucide-react';
import type { Profile, Workout } from '@/lib/supabase/client';

interface AthleteDashboardProps {
  profile: Profile;
}

export function AthleteDashboard({ profile }: AthleteDashboardProps) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [stats, setStats] = useState({ totalWorkouts: 0, completedWorkouts: 0, completionRate: 0, totalDistance: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profile.id]);

  const loadData = async () => {
    try {
      const [planData, statsData] = await Promise.all([
        getAthleteCurrentPlan(profile.id),
        getAthleteStats(profile.id),
      ]);

      if (planData && planData.workouts) {
        setWorkouts(planData.workouts as Workout[]);
      }
      setStats(statsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleWorkoutComplete = async (workoutId: string, currentStatus: boolean) => {
    try {
      await updateWorkout(workoutId, { completed: !currentStatus });
      setWorkouts(workouts.map(w =>
        w.id === workoutId ? { ...w, completed: !currentStatus } : w
      ));
      await getAthleteStats(profile.id).then(setStats);
    } catch (error) {
      console.error('Error updating workout:', error);
    }
  };

  const getWorkoutTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      'Fondo': 'bg-blue-100 text-blue-800',
      'Series': 'bg-red-100 text-red-800',
      'Tempo': 'bg-orange-100 text-orange-800',
      'Recuperación': 'bg-green-100 text-green-800',
      'Descanso': 'bg-gray-100 text-gray-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getDayName = (dateString: string) => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const date = new Date(dateString + 'T00:00:00');
    return days[date.getDay()];
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          ¡Hola, {profile.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground text-lg italic">
          &ldquo;Nunca dudes.&rdquo;
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Esta Semana</CardDescription>
            <CardTitle className="text-3xl">{stats.totalWorkouts}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Entrenos totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completados</CardDescription>
            <CardTitle className="text-3xl text-accent">{stats.completedWorkouts}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Entrenos hechos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Progreso</CardDescription>
            <CardTitle className="text-3xl">{Math.round(stats.completionRate)}%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Completado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Distancia</CardDescription>
            <CardTitle className="text-3xl text-primary">{stats.totalDistance.toFixed(1)}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Kilómetros</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Calendar className="w-6 h-6" />
                Plan Semanal
              </CardTitle>
              <CardDescription>Tus entrenamientos de esta semana</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {workouts.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-semibold mb-2">No hay plan asignado</p>
              <p className="text-muted-foreground">
                Tu entrenador pronto te asignará un plan semanal
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {workouts.map((workout) => (
                <div
                  key={workout.id}
                  className="border rounded-xl p-4 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge className={getWorkoutTypeColor(workout.type)}>
                          {workout.type}
                        </Badge>
                        <span className="font-semibold text-lg">
                          {getDayName(workout.day)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(workout.day + 'T00:00:00').toLocaleDateString()}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                        {workout.distance && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            <span>{workout.distance} km</span>
                          </div>
                        )}
                        {workout.pace && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>{workout.pace}</span>
                          </div>
                        )}
                      </div>

                      {workout.notes && (
                        <p className="text-sm text-muted-foreground bg-gray-50 p-3 rounded-lg">
                          {workout.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        variant={workout.completed ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleWorkoutComplete(workout.id, workout.completed)}
                        className={workout.completed ? 'bg-accent hover:bg-accent/90' : ''}
                      >
                        {workout.completed ? (
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                        ) : (
                          <Circle className="w-4 h-4 mr-2" />
                        )}
                        {workout.completed ? 'Hecho' : 'Marcar'}
                      </Button>

                      <Link href={`/workout/${workout.id}`}>
                        <Button variant="ghost" size="sm" className="w-full">
                          Ver
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
