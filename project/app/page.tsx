import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Calendar, TrendingUp, Users, Award, Target, Clock } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary via-primary/90 to-accent/20">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
            Cacique Runner
          </h1>
          <div className="inline-block bg-accent px-6 py-2 rounded-full mb-8">
            <p className="text-2xl md:text-3xl font-bold text-foreground italic">
              &ldquo;Nunca dudes.&rdquo;
            </p>
          </div>
          <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-3xl mx-auto">
            Tu plataforma de entrenamiento personalizado. Planes semanales diseñados por entrenadores profesionales.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-foreground font-bold text-lg px-8 py-6">
                Comienza Gratis
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="bg-white/10 text-white border-white hover:bg-white hover:text-primary font-bold text-lg px-8 py-6 backdrop-blur-sm">
                Ingresar
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              ¿Qué ofrecemos?
            </h2>
            <p className="text-xl text-muted-foreground">
              Herramientas profesionales para mejorar tu rendimiento
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary transition-all hover:shadow-xl rounded-2xl">
              <CardHeader>
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">Plan Semanal</CardTitle>
                <CardDescription className="text-base">
                  Entrenos personalizados adaptados a tu nivel y objetivos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-accent" />
                    Objetivos claros cada semana
                  </li>
                  <li className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent" />
                    Ritmos y distancias precisas
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-all hover:shadow-xl rounded-2xl">
              <CardHeader>
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">Seguimiento de Progreso</CardTitle>
                <CardDescription className="text-base">
                  Visualiza tu evolución con estadísticas detalladas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent" />
                    Gráficos de rendimiento
                  </li>
                  <li className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-accent" />
                    Logros y metas cumplidas
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-all hover:shadow-xl rounded-2xl">
              <CardHeader>
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">Comunidad Activa</CardTitle>
                <CardDescription className="text-base">
                  Conecta con otros corredores y entrenadores
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-accent" />
                    Feedback personalizado
                  </li>
                  <li className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-accent" />
                    Motivación constante
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="coaches" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Nuestros Entrenadores
            </h2>
            <p className="text-xl text-muted-foreground">
              Profesionales certificados dedicados a tu éxito
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Carlos Mendoza',
                specialty: 'Maratón y Media Maratón',
                experience: '15 años de experiencia',
              },
              {
                name: 'Ana Rodríguez',
                specialty: 'Velocidad y 10K',
                experience: '10 años de experiencia',
              },
              {
                name: 'Luis Fernández',
                specialty: 'Trail Running',
                experience: '12 años de experiencia',
              },
            ].map((coach) => (
              <Card key={coach.name} className="text-center hover:shadow-xl transition-all rounded-2xl">
                <CardHeader>
                  <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-4xl font-bold text-white">
                      {coach.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <CardTitle className="text-xl">{coach.name}</CardTitle>
                  <CardDescription className="text-primary font-semibold">
                    {coach.specialty}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{coach.experience}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary to-accent">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Únete al Club Cacique Runner
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Comienza tu transformación hoy. Tu mejor versión te está esperando.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100 font-bold text-lg px-12 py-6">
              Comienza tu Entrenamiento
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
