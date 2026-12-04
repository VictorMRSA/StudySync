import { Button } from "@/components/ui/button";
import { Home, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StudySyncLogo } from "@/components/StudySyncBrand";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";

export const SimpleNavigation = () => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b shadow-soft">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="StudySync — Voltar ao início"
          className="flex items-center gap-2.5 cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <StudySyncLogo size="md" />
          <span className="text-xl font-bold text-foreground tracking-tight">
            StudySync
          </span>
        </button>
        
        <nav aria-label="Navegação secundária" className="flex items-center gap-2">
          <AccessibilityMenu />
          <Button variant="ghost" onClick={() => navigate('/difficulties')}>
            <TrendingDown className="h-4 w-4 mr-2" aria-hidden="true" />
            Minhas Dificuldades
          </Button>
          <Button variant="outline" onClick={() => navigate('/')}>
            <Home className="h-4 w-4 mr-2" aria-hidden="true" />
            Início
          </Button>
        </nav>
      </div>
    </header>
  );
};
