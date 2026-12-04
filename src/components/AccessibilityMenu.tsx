import React from "react";
import { useTheme } from "next-themes";
import {
  Sun,
  Moon,
  Contrast,
  BookOpenText,
  RotateCcw,
  SlidersHorizontal,
  PauseCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useAccessibility,
  type FontScale,
} from "@/contexts/AccessibilityContext";
import { cn } from "@/lib/utils";

const FONT_OPTIONS: { value: FontScale; label: string; title: string }[] = [
  { value: "normal", label: "A", title: "Tamanho padrão (100%)" },
  { value: "large", label: "A+", title: "Texto grande (110%)" },
  { value: "xlarge", label: "A++", title: "Texto maior (120%)" },
];

export const AccessibilityMenu: React.FC<{ className?: string }> = ({
  className,
}) => {
  const { theme, setTheme } = useTheme();
  const {
    highContrast,
    fontScale,
    readingMode,
    reduceMotion,
    setHighContrast,
    setFontScale,
    setReadingMode,
    setReduceMotion,
    resetAccessibility,
    hasCustomAccessibility,
  } = useAccessibility();

  const isDark = theme === "dark";
  const hasAnyCustomization = isDark || hasCustomAccessibility;

  const handleResetAll = () => {
    setTheme("light");
    resetAccessibility();
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "relative w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors",
            hasAnyCustomization && "text-primary bg-primary/10 hover:bg-primary/15",
            className
          )}
          title="Aparência e Acessibilidade"
          aria-label="Aparência e Acessibilidade"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {hasAnyCustomization && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-foreground leading-none">
              Aparência e Leitura
            </h4>
            <p className="text-[11px] text-muted-foreground mt-1">
              Personalize tema, contraste e conforto visual
            </p>
          </div>
          {hasAnyCustomization && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetAll}
              className="h-7 px-2 text-[11px] text-muted-foreground hover:text-foreground gap-1"
              title="Restaurar padrão"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Padrão</span>
            </Button>
          )}
        </div>

        {/* Tema Claro / Escuro */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Tema
          </Label>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-muted/60 border border-border/60">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={cn(
                "flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                !isDark
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Claro</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={cn(
                "flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                isDark
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Noturno</span>
            </button>
          </div>
        </div>

        {/* Tamanho da Fonte */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">
            Tamanho do texto
          </Label>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-muted/60 border border-border/60">
            {FONT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                title={opt.title}
                onClick={() => setFontScale(opt.value)}
                className={cn(
                  "py-1.5 rounded-md text-xs font-semibold transition-colors",
                  fontScale === opt.value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Switches de Acessibilidade */}
        <div className="space-y-3 pt-1 border-t border-border/60">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Contrast className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <Label
                  htmlFor="a11y-high-contrast"
                  className="text-xs font-medium text-foreground cursor-pointer"
                >
                  Alto contraste
                </Label>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                  Bordas, textos e foco reforçados
                </p>
              </div>
            </div>
            <Switch
              id="a11y-high-contrast"
              checked={highContrast}
              onCheckedChange={setHighContrast}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <BookOpenText className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <Label
                  htmlFor="a11y-reading-mode"
                  className="text-xs font-medium text-foreground cursor-pointer"
                >
                  Leitura confortável
                </Label>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                  Maior espaçamento entre linhas e palavras
                </p>
              </div>
            </div>
            <Switch
              id="a11y-reading-mode"
              checked={readingMode}
              onCheckedChange={setReadingMode}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <PauseCircle className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <Label
                  htmlFor="a11y-reduce-motion"
                  className="text-xs font-medium text-foreground cursor-pointer"
                >
                  Reduzir animações
                </Label>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">
                  Desativa transições e movimentos
                </p>
              </div>
            </div>
            <Switch
              id="a11y-reduce-motion"
              checked={reduceMotion}
              onCheckedChange={setReduceMotion}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
