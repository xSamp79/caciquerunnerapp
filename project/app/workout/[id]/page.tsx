'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { getWorkoutById, updateWorkout, createFeedback, uploadPhoto } from '@/lib/supabase/queries';
import { getCurrentUser } from '@/lib/supabase/auth';
import { ArrowLeft, MapPin, Clock, Calendar, CheckCircle2, Upload, Image as ImageIcon } from 'lucide-react';
import type { Workout } from '@/lib/supabase/client';

export default function WorkoutDetailPage() {
  const router = useRouter();
  const params = useParams();
  const workoutId = params.id as string;

  const [workout, setWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feeling, setFeeling] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadWorkout();
  }, [workoutId]);

  const loadWorkout = async () => {
    try {
      const data = await getWorkoutById(workoutId);
      setWorkout(data);
    } catch (error) {
      console.error('Error loading workout:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMarkComplete = async () => {
    try {
      await updateWorkout(workoutId, { completed: true });
      setWorkout({ ...workout, completed: true });
    } catch (error) {
      console.error('Error marking workout complete:', error);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!feeling.trim()) {
      alert('Por favor describe cómo te sentiste en el entreno');
      return;
    }

    setSubmitting(true);
    try {
      const user = await getCurrentUser();
      if (!user) return;

      let photoUrl = null;
      if (photoFile) {
        const path = `${user.id}/${Date.now()}_${photoFile.name}`;
        photoUrl = await uploadPhoto(photoFile, path);
      }

      await createFeedback({
        workout_id: workoutId,
        user_id: user.id,
        feeling,
        photo_url: photoUrl,
      });

      alert('¡Feedback guardado exitosamente!');
      setFeeling('');
      setPhotoFile(null);
      setPhotoPreview(null);
      loadWorkout();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Error al guardar el feedback');
    } finally {
      setSubmitting(false);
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Entreno no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-8">
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Badge className={getWorkoutTypeColor(workout.type)}>
                  {workout.type}
                </Badge>
                <CardTitle className="text-3xl">
                  Entreno del {new Date(workout.day + 'T00:00:00').toLocaleDateString('es-ES', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long'
                  })}
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(workout.day + 'T00:00:00').toLocaleDateString()}
                </CardDescription>
              </div>
              {!workout.completed && (
                <Button
                  onClick={handleMarkComplete}
                  className="bg-accent hover:bg-accent/90"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Marcar como Hecho
                </Button>
              )}
              {workout.completed && (
                <Badge className="bg-accent text-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Completado
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workout.distance && (
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Distancia</p>
                    <p className="text-xl font-bold">{workout.distance} km</p>
                  </div>
                </div>
              )}

              {workout.pace && (
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Ritmo</p>
                    <p className="text-xl font-bold">{workout.pace}</p>
                  </div>
                </div>
              )}
            </div>

            {workout.notes && (
              <div className="p-4 bg-blue-50 border-l-4 border-primary rounded-lg">
                <p className="text-sm font-semibold text-primary mb-2">Notas del Entrenador</p>
                <p className="text-foreground">{workout.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {workout.completed && (
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-2xl">Agregar Feedback</CardTitle>
              <CardDescription>
                Comparte cómo te sentiste durante el entreno
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="feeling">¿Cómo te sentiste?</Label>
                <Textarea
                  id="feeling"
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  placeholder="Describe tu sensación durante el entreno, nivel de esfuerzo, etc..."
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label>Foto del Entreno (opcional)</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {photoPreview ? (
                    <div className="space-y-4">
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="max-h-64 mx-auto rounded-lg"
                      />
                      <Button
                        variant="outline"
                        onClick={() => {
                          setPhotoFile(null);
                          setPhotoPreview(null);
                        }}
                      >
                        Eliminar
                      </Button>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Click para subir una foto
                      </p>
                    </label>
                  )}
                </div>
              </div>

              <Button
                onClick={handleSubmitFeedback}
                disabled={submitting || !feeling.trim()}
                className="w-full bg-primary hover:bg-accent hover:text-foreground"
              >
                <Upload className="w-4 h-4 mr-2" />
                {submitting ? 'Guardando...' : 'Guardar Feedback'}
              </Button>
            </CardContent>
          </Card>
        )}

        {workout.feedbacks && workout.feedbacks.length > 0 && (
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-2xl">Tu Feedback</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {workout.feedbacks.map((feedback: any) => (
                <div key={feedback.id} className="border rounded-lg p-4 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {new Date(feedback.created_at).toLocaleString('es-ES')}
                  </p>
                  <p className="text-foreground">{feedback.feeling}</p>
                  {feedback.photo_url && (
                    <img
                      src={feedback.photo_url}
                      alt="Workout"
                      className="w-full max-h-96 object-cover rounded-lg"
                    />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
