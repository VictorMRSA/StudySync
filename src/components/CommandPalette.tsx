import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  LayoutGrid,
  Users,
  Calendar,
  BookOpen,
  Trophy,
  User,
  Shield,
  Moon,
  Sun,
  Contrast,
  BookOpenText,
  TrendingDown,
  Target,
  Clock,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SyncNodeIcon } from "@/components/StudySyncBrand";
import { useAdmin } from "@/hooks/useAdmin";
import { useAccessibility } from "@/contexts/AccessibilityContext";

interface CommandPaletteProps {
  onTabChange?: (tab: string) => void;
}

export const openCommandPalette = () => {
  window.dispatchEvent(new Event("open-command-palette"));
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  onTabChange,
}) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const { theme, setTheme } = useTheme();
  const {
    highContrast,
    readingMode,
    setHighContrast,
    setReadingMode,
  } = useAccessibility();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const handleOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleOpenEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleOpenEvent);
    };
  }, []);

  const goToTab = (tabId: string) => {
    setOpen(false);
    navigate(`/?tab=${tabId}`);
    onTabChange?.(tabId);
  };

  const goToRoute = (route: string) => {
    setOpen(false);
    navigate(route);
  };

  const isDark = theme === "dark";

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <DialogTitle className="sr-only">Navegação rápida pelo teclado</DialogTitle>
      <DialogDescription className="sr-only">
        Pesquise páginas, ferramentas de estudo ou configurações de acessibilidade.
      </DialogDescription>
      <CommandInput placeholder="Ir para página, ferramenta ou acessibilidade..." />
      <CommandList>
        <CommandEmpty>Nenhum comando encontrado.</CommandEmpty>

        <CommandGroup heading="Workspace">
          <CommandItem onSelect={() => goToTab("dashboard")}>
            <LayoutGrid className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => goToTab("classes")}>
            <Users className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Turmas</span>
          </CommandItem>
          <CommandItem onSelect={() => goToTab("calendar")}>
            <Calendar className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Calendário</span>
          </CommandItem>
          <CommandItem onSelect={() => goToTab("materials")}>
            <BookOpen className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Materiais</span>
          </CommandItem>
          <CommandItem onSelect={() => goToTab("ai-assistant")}>
            <SyncNodeIcon className="mr-2 h-4 w-4" />
            <span>IA Assistente</span>
          </CommandItem>
          <CommandItem onSelect={() => goToTab("achievements")}>
            <Trophy className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Conquistas</span>
          </CommandItem>
          <CommandItem onSelect={() => goToTab("profile")}>
            <User className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Perfil e Configurações</span>
          </CommandItem>
          {isAdmin && (
            <CommandItem onSelect={() => goToTab("admin")}>
              <Shield className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>Admin</span>
            </CommandItem>
          )}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Ferramentas de Estudo">
          <CommandItem onSelect={() => goToRoute("/focus")}>
            <Clock className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Modo Foco (Pomodoro)</span>
          </CommandItem>
          <CommandItem onSelect={() => goToRoute("/difficulties")}>
            <TrendingDown className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Minhas Dificuldades</span>
          </CommandItem>
          <CommandItem onSelect={() => goToRoute("/journey")}>
            <Target className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Jornada Acadêmica</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Aparência e Acessibilidade">
          <CommandItem
            onSelect={() => {
              setTheme(isDark ? "light" : "dark");
              setOpen(false);
            }}
          >
            {isDark ? (
              <Sun className="mr-2 h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="mr-2 h-4 w-4" aria-hidden="true" />
            )}
            <span>{isDark ? "Mudar para Tema Claro" : "Mudar para Modo Noturno"}</span>
            <CommandShortcut>{isDark ? "Claro" : "Noturno"}</CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setHighContrast(!highContrast);
              setOpen(false);
            }}
          >
            <Contrast className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>{highContrast ? "Desativar Alto Contraste" : "Ativar Alto Contraste"}</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              setReadingMode(!readingMode);
              setOpen(false);
            }}
          >
            <BookOpenText className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>{readingMode ? "Desativar Leitura Confortável" : "Ativar Leitura Confortável"}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};
