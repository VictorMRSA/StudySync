import { Button } from "@/components/ui/button";
import { Home, TrendingDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StudySyncLogo } from "@/components/StudySyncBrand";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";

export const SimpleNavigation = () => {
  const navigate = useNavigate();

  return (
    <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b shadow-soft">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <StudySyncLogo size="md" />
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            StudySync
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <AccessibilityMenu />
          <Button variant="ghost" onClick={() => navigate('/difficulties')}>
            <TrendingDown className="h-4 w-4 mr-2" />
            Minhas Dificuldades
          </Button>
          <Button variant="outline" onClick={() => navigate('/')}>
            <Home className="h-4 w-4 mr-2" />
            Início
          </Button>
        </div>
      </div>
    </div>
  );
};
