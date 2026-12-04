import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { LevelProgressRing } from '@/components/StudySyncBrand';

interface LevelUpNotificationProps {
  level: number;
  onClose: () => void;
}

export const LevelUpNotification = ({ level, onClose }: LevelUpNotificationProps) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onClose, 300);
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in"
    >
      <Card className="border border-border/70 border-l-4 border-l-indigo-600 shadow-large p-8 max-w-md text-center animate-scale-in">
        <div className="flex flex-col items-center gap-4">
          <div className="p-2 rounded-full border border-indigo-200/70 dark:border-indigo-800/50 bg-indigo-50/50 dark:bg-indigo-950/30">
            <LevelProgressRing progress={100} level={level} size={68} strokeWidth={4} />
          </div>
          
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-1 tracking-tight">
              Novo nível alcançado!
            </h2>
            <p className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400 mb-2">
              Nível {level}
            </p>
            <p className="text-sm text-muted-foreground">
              Continue assim e alcance novos patamares!
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
