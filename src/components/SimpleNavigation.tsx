import { Button } from "@/components/ui/button";
import { Home, TrendingDown, Clock, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StudySyncLogo } from "@/components/StudySyncBrand";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { CommandPalette, openCommandPalette } from "@/components/CommandPalette";

export const SimpleNavigation = () => {
  const navigate = useNavigate();

  return (
    <>
      <CommandPalette />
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
            <Button
              variant="outline"
              size="sm"
              onClick={openCommandPalette}
              className="gap-2 text-muted-foreground hover:text-foreground"
              title="Navegação rápida e ferramentas (Ctrl+K)"
              aria-label="Abrir navegação rápida (Ctrl+K)"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Busca rápida</span>
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono bg-muted border rounded">
                Ctrl K
              </kbd>
            </Button>
            <AccessibilityMenu />
            <Button variant="ghost" onClick={() => navigate('/focus')}>
              <Clock className="h-4 w-4 mr-2" aria-hidden="true" />
              <span className="hidden sm:inline">Modo Foco</span>
            </Button>
            <Button variant="ghost" onClick={() => navigate('/difficulties')}>
              <TrendingDown className="h-4 w-4 mr-2" aria-hidden="true" />
              <span className="hidden sm:inline">Dificuldades</span>
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              <Home className="h-4 w-4 mr-2" aria-hidden="true" />
              Início
            </Button>
          </nav>
        </div>
      </header>
    </>
  );
};
