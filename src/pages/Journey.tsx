// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SimpleNavigation } from '@/components/SimpleNavigation';
import { useGamification } from '@/hooks/useGamification';
import { toast } from '@/hooks/use-toast';
import { MapPin, CheckCircle, Target, Clock } from 'lucide-react';

interface DailyGoal {
  id: string;
  goal_type: string;
  completed: boolean;
}

const GOAL_TYPES = [
  { type: 'study_15min', label: 'Estudar por 15 minutos', icon: Clock, route: '/focus', hint: 'Modo Foco' },
  { type: 'complete_quiz', label: 'Completar 1 quiz', icon: Target, route: '/?tab=materials', hint: 'Fazer Quiz' },
  { type: 'add_material', label: 'Adicionar 1 material', icon: MapPin, route: '/?tab=materials', hint: 'Enviar Material' },
];

export default function Journey() {
  const navigate = useNavigate();
  const { awardBadge } = useGamification();
  const [loading, setLoading] = useState(true);
  const [dailyGoals, setDailyGoals] = useState<DailyGoal[]>([]);
  const [currentMarco, setCurrentMarco] = useState(0);
  const [studyMinutesToday, setStudyMinutesToday] = useState(0);

  useEffect(() => {
    loadJourney();
  }, []);

  const loadJourney = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).toISOString();
      const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).toISOString();

      // Verificar atividades reais de hoje automaticamente em paralelo
      const [focusRes, quizRes, materialRes, goalsRes] = await Promise.all([
        supabase
          .from('focus_sessions')
          .select('duration_minutes')
          .eq('user_id', user.id)
          .eq('completed', true)
          .gte('created_at', startOfToday)
          .lte('created_at', endOfToday),
        supabase
          .from('quiz_sessions')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .gte('created_at', startOfToday)
          .lte('created_at', endOfToday),
        supabase
          .from('materials')
          .select('id', { count: 'exact', head: true })
          .eq('uploaded_by', user.id)
          .gte('created_at', startOfToday)
          .lte('created_at', endOfToday),
        supabase
          .from('daily_goals')
          .select('*')
          .eq('user_id', user.id)
          .eq('goal_date', today),
      ]);

      const totalMinutesToday = (focusRes.data || []).reduce(
        (acc, s) => acc + (s.duration_minutes || 0),
        0
      );
      setStudyMinutesToday(totalMinutesToday);

      const autoCompletionMap: Record<string, boolean> = {
        study_15min: totalMinutesToday >= 15,
        complete_quiz: (quizRes.count || 0) >= 1,
        add_material: (materialRes.count || 0) >= 1,
      };

      let goals = goalsRes.data || [];

      if (goals.length === 0) {
        const newGoals = GOAL_TYPES.map(g => ({
          user_id: user.id,
          goal_type: g.type,
          goal_date: today,
          completed: !!autoCompletionMap[g.type],
        }));

        const { data: created } = await supabase
          .from('daily_goals')
          .insert(newGoals)
          .select();

        goals = created || [];
      } else {
        // Sincronizar metas pendentes caso o aluno tenha concluído as atividades hoje
        const toCompleteIds = goals
          .filter(g => !g.completed && autoCompletionMap[g.goal_type])
          .map(g => g.id);

        if (toCompleteIds.length > 0) {
          await supabase
            .from('daily_goals')
            .update({ completed: true })
            .in('id', toCompleteIds);

          goals = goals.map(g =>
            toCompleteIds.includes(g.id) ? { ...g, completed: true } : g
          );

          const allDoneNow = GOAL_TYPES.every(gt =>
            goals.some(g => g.goal_type === gt.type && g.completed)
          );
          if (allDoneNow) {
            toast({
              title: '🎉 Dia de jornada concluído!',
              description: 'Você completou todas as 3 metas de hoje e avançou 1 marco!',
            });
          }
        }
      }

      setDailyGoals(goals);

      // Calcular marcos: 1 dia de jornada = todas as 3 tarefas concluídas no mesmo dia
      const { data: allCompletedGoals } = await supabase
        .from('daily_goals')
        .select('goal_date, goal_type')
        .eq('user_id', user.id)
        .eq('completed', true);

      const goalsByDate = new Map<string, Set<string>>();
      (allCompletedGoals || []).forEach(row => {
        if (!goalsByDate.has(row.goal_date)) {
          goalsByDate.set(row.goal_date, new Set());
        }
        goalsByDate.get(row.goal_date)!.add(row.goal_type);
      });

      let completedDays = 0;
      goalsByDate.forEach(types => {
        if (GOAL_TYPES.every(gt => types.has(gt.type))) {
          completedDays += 1;
        }
      });

      setCurrentMarco(completedDays);

      // Verificar badges
      if (completedDays >= 7) {
        await awardBadge('Explorador');
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading journey:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SimpleNavigation />
        <div className="container mx-auto p-6 flex items-center justify-center min-h-[80vh]">
          <p className="text-muted-foreground">Carregando jornada...</p>
        </div>
      </div>
    );
  }

  const completedToday = GOAL_TYPES.filter(gt =>
    dailyGoals.some(g => g.goal_type === gt.type && g.completed)
  ).length;
  const progressToday = (completedToday / 3) * 100;
  const progressTotal = Math.min((currentMarco / 30) * 100, 100);

  return (
    <div className="min-h-screen bg-background">
      <SimpleNavigation />
      
      <div className="container mx-auto p-6 max-w-5xl">
        <h1 className="text-4xl font-bold mb-8">Minha Jornada do Conhecimento</h1>

        {/* Metas Diárias */}
        <Card className="border-l-4 border-primary shadow-soft p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Metas de Hoje</h2>
            <span className="text-xs text-muted-foreground">
              Contagem automática • 3/3 = 1 dia de jornada
            </span>
          </div>
          <Progress value={progressToday} className="mb-6" />
          
          <div className="grid gap-4">
            {GOAL_TYPES.map((goalType) => {
              const goal = dailyGoals.find(g => g.goal_type === goalType.type);
              const isCompleted = !!goal?.completed;
              const Icon = goalType.icon;

              return (
                <div
                  key={goalType.type}
                  onClick={() => {
                    if (!isCompleted && goalType.route) {
                      navigate(goalType.route);
                    }
                  }}
                  className={`flex items-center gap-4 p-4 border rounded-lg transition-colors ${
                    isCompleted
                      ? 'bg-success/10 border-success'
                      : 'border-muted hover:bg-muted/30 cursor-pointer'
                  }`}
                >
                  <Icon className={`h-6 w-6 ${isCompleted ? 'text-success' : 'text-muted-foreground'}`} />
                  <div className="flex-1">
                    <span className="font-medium block">{goalType.label}</span>
                    {goalType.type === 'study_15min' && !isCompleted && (
                      <span className="text-xs text-muted-foreground">
                        {studyMinutesToday}/15 min hoje ({goalType.hint})
                      </span>
                    )}
                    {goalType.type !== 'study_15min' && !isCompleted && (
                      <span className="text-xs text-muted-foreground">
                        Pendente • Clique para ir para {goalType.hint}
                      </span>
                    )}
                  </div>
                  {isCompleted ? (
                    <CheckCircle className="h-6 w-6 text-success" />
                  ) : (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                      Automático
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Trilha de 30 Marcos */}
        <Card className="border-l-4 border-accent shadow-soft p-6">
          <h2 className="text-2xl font-bold mb-4">Trilha do Conhecimento</h2>
          <div className="flex items-center gap-4 mb-6">
            <MapPin className="h-6 w-6 text-accent" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">
                Marco {currentMarco} de 30
              </p>
              <Progress value={progressTotal} />
            </div>
          </div>

          <div className="grid grid-cols-10 gap-3">
            {Array.from({ length: 30 }, (_, i) => i + 1).map(marco => {
              const isReached = marco <= currentMarco;
              const isCurrent = marco === currentMarco + 1;
              const isMilestone = marco === 7 || marco === 15 || marco === 30;

              return (
                <div
                  key={marco}
                  className={`aspect-square flex items-center justify-center rounded-full border-2 font-bold transition-all ${
                    isReached
                      ? 'bg-primary text-primary-foreground border-primary shadow-medium'
                      : isCurrent
                      ? 'border-primary text-primary animate-pulse'
                      : 'border-muted text-muted-foreground'
                  } ${isMilestone ? 'ring-4 ring-warning/30' : ''}`}
                >
                  {isReached ? '✓' : marco}
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-bold mb-2">📍 Marcos Especiais:</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>Marco 7: Desbloqueie um badge especial!</li>
              <li>Marco 15: Desbloqueie outro badge!</li>
              <li>Marco 30: Desbloqueie o badge final da jornada!</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
