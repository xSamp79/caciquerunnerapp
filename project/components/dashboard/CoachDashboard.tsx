'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getCoachAthletes, createPlan, createWorkout } from '@/lib/supabase/queries';
import { Users, Plus, Calendar, CheckCircle } from 'lucide-react';
import type { Profile } from '@/lib/supabase/client';

interface CoachDashboardProps {
  profile: Profile;
}

export function CoachDashboard({ profile }: CoachDashboardProps) {
  const [athletes, setAthletes] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAthlete, setSelectedAthlete] = useState('');
  const [weekStart, setWeekStart] = useState('');
  const [workouts, setWorkouts] = useState([
    { day: '', type: 'Fondo', distance: '', pace: '', notes: '' },
  ]);

  useEffect(() => {
    loadAthletes();
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1);
    setWeekStart(monday.toISOString().split('T')[0]);
  }, [profile.id]);

  const loadAthletes = async () => {
    try {
      const data = await getCoachAthletes(profile.id);
      setAthletes(data || []);
    } catch (error) {
      console.error('Error loading athletes:', error);
    } finally {
      setLoading(false);
    }
  };

  const addWorkoutRow = () => {
    setWorkouts([...workouts, { day: '', type: 'Fondo', distance: '', pace: '', notes: '' }]);
  };

  const updateWorkoutRow = (index: number, field: string, value: string) => {
    const newWorkouts = [...workouts];
    newWorkouts[index] = { ...newWorkouts[index], [field]: value };
    setWorkouts(newWorkouts);
  };

  const handleCreatePlan = async () => {
    if (!selectedAthlete || !weekStart) {
      alert('Por favor selecciona un atleta y fecha de inicio');
      return;
    }

    try {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);

      const plan = await createPlan(
        selectedAthlete,
        profile.id,
        weekStart,
        weekEnd.toISOString().split('T')[0]
      );

      for (const workout of workouts) {
        if (workout.day && workout.type) {
          await createWorkout({
            plan_id: plan.id,
            day: workout.day,
            type: workout.type,
            distance: workout.distance ? parseFloat(workout.distance) : null,
            pace: workout.pace || null,
            notes: workout.notes || null,
          });
        }
      }

      alert('Plan creado exitosamente');
      setIsDialogOpen(false);
      setWorkouts([{ day: '', type: 'Fondo', distance: '', pace: '', notes: '' }]);
    } catch (error) {
      console.error('Error creating plan:', error);
      alert('Error al crear el plan');
    }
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
          Panel de Entrenador
        </h1>
        <p className="text-muted-foreground text-lg">
          Gestiona tus atletas y crea planes de entrenamiento
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Atletas</CardDescription>
            <CardTitle className="text-3xl">{athletes.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Bajo tu supervisión</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Planes Activos</CardDescription>
            <CardTitle className="text-3xl text-primary">0</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Esta semana</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completados</CardDescription>
            <CardTitle className="text-3xl text-accent">0%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Promedio grupal</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Calendar className="w-6 h-6" />
                Crear Nuevo Plan
              </CardTitle>
              <CardDescription>Diseña un plan semanal para tus atletas</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-accent hover:text-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Plan
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Crear Plan Semanal</DialogTitle>
                  <DialogDescription>
                    Completa los detalles del plan de entrenamiento
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Seleccionar Atleta</Label>
                    <Select value={selectedAthlete} onValueChange={setSelectedAthlete}>
                      <SelectTrigger>
                        <SelectValue placeholder="Elige un atleta" />
                      </SelectTrigger>
                      <SelectContent>
                        {athletes.map((athlete) => (
                          <SelectItem key={athlete.id} value={athlete.id}>
                            {athlete.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Inicio de Semana</Label>
                    <Input
                      type="date"
                      value={weekStart}
                      onChange={(e) => setWeekStart(e.target.value)}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-lg">Entrenamientos</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addWorkoutRow}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Agregar
                      </Button>
                    </div>

                    {workouts.map((workout, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Día</Label>
                            <Input
                              type="date"
                              value={workout.day}
                              onChange={(e) => updateWorkoutRow(index, 'day', e.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Tipo</Label>
                            <Select
                              value={workout.type}
                              onValueChange={(value) => updateWorkoutRow(index, 'type', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Fondo">Fondo</SelectItem>
                                <SelectItem value="Series">Series</SelectItem>
                                <SelectItem value="Tempo">Tempo</SelectItem>
                                <SelectItem value="Recuperación">Recuperación</SelectItem>
                                <SelectItem value="Descanso">Descanso</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label>Distancia (km)</Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={workout.distance}
                              onChange={(e) => updateWorkoutRow(index, 'distance', e.target.value)}
                              placeholder="10.5"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Ritmo</Label>
                            <Input
                              value={workout.pace}
                              onChange={(e) => updateWorkoutRow(index, 'pace', e.target.value)}
                              placeholder="5:30/km"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Notas</Label>
                          <Textarea
                            value={workout.notes}
                            onChange={(e) => updateWorkoutRow(index, 'notes', e.target.value)}
                            placeholder="Instrucciones adicionales..."
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button
                    onClick={handleCreatePlan}
                    className="w-full bg-primary hover:bg-accent hover:text-foreground"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Crear Plan
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Users className="w-6 h-6" />
            Mis Atletas
          </CardTitle>
          <CardDescription>Lista de corredores bajo tu supervisión</CardDescription>
        </CardHeader>
        <CardContent>
          {athletes.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-semibold mb-2">No tienes atletas asignados</p>
              <p className="text-muted-foreground">
                Los atletas aparecerán aquí cuando te asignen como su entrenador
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {athletes.map((athlete) => (
                <Card key={athlete.id} className="hover:shadow-md transition-all">
                  <CardHeader>
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full mx-auto mb-2 flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">
                        {athlete.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <CardTitle className="text-center text-lg">{athlete.name}</CardTitle>
                    <CardDescription className="text-center">{athlete.email}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
