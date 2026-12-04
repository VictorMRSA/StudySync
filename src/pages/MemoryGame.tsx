// @ts-nocheck
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SimpleNavigation } from '@/components/SimpleNavigation';
import { useGamification } from '@/hooks/useGamification';
import { toast } from '@/hooks/use-toast';
import { Timer, Trophy } from 'lucide-react';

interface Flashcard {
  term: string;
  definition: string;
}

interface MemoryCard {
  id: string;
  content: string;
  type: 'term' | 'definition';
  pairId: number;
  flipped: boolean;
  matched: boolean;
}

export default function MemoryGame() {
  const { materialId } = useParams();
  const navigate = useNavigate();
  const { addExperience } = useGamification();
  
  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [moves, setMoves] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);

  useEffect(() => {
    loadGame();
  }, [materialId]);

  useEffect(() => {
    if (!gameStarted || gameFinished) return;

    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameFinished]);

  const loadGame = async () => {
    try {
      const { data: material } = await supabase
        .from('materials')
        .select('*')
        .eq('id', materialId)
        .single();

      if (!material) {
        toast({ title: 'Material não encontrado', variant: 'destructive' });
        navigate(-1);
        return;
      }

      // Buscar resumos do material para mais contexto
      const { data: summaries } = await supabase
        .from('ai_summaries')
        .select('content')
        .eq('material_id', materialId)
        .order('created_at', { ascending: false })
        .limit(1);

      const content = summaries?.[0]?.content || material.extracted_text || material.description || material.title;

      const data = await api.generateFlashcards(content, material.title);
      
      const flashcards: Flashcard[] = data.flashcards || [];
      
      if (!flashcards.length) {
        toast({ title: 'Nenhum par gerado', description: 'Adicione mais conteúdo ao material e tente novamente.', variant: 'destructive' });
        navigate(-1);
        return;
      }
      const memoryCards: MemoryCard[] = [];

      flashcards.forEach((card, index) => {
        memoryCards.push({
          id: `term-${index}`,
          content: card.term,
          type: 'term',
          pairId: index,
          flipped: false,
          matched: false,
        });
        memoryCards.push({
          id: `def-${index}`,
          content: card.definition,
          type: 'definition',
          pairId: index,
          flipped: false,
          matched: false,
        });
      });

      // Embaralhar
      const shuffled = memoryCards.sort(() => Math.random() - 0.5);
      setCards(shuffled);
      setLoading(false);
    } catch (error) {
      console.error('Error loading memory game:', error);
      toast({ title: 'Erro ao carregar jogo', variant: 'destructive' });
      navigate(-1);
    }
  };

  const handleCardClick = (cardId: string) => {
    if (!gameStarted) setGameStarted(true);
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.flipped || card.matched || flippedCards.length >= 2) return;

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    setCards(prev => prev.map(c => 
      c.id === cardId ? { ...c, flipped: true } : c
    ));

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      
      const [card1Id, card2Id] = newFlipped;
      const card1 = cards.find(c => c.id === card1Id);
      const card2 = cards.find(c => c.id === card2Id);

      if (card1 && card2 && card1.pairId === card2.pairId) {
        // Match!
        setCards(prev => prev.map(c => 
          c.id === card1Id || c.id === card2Id ? { ...c, matched: true } : c
        ));
        setMatchedPairs(prev => prev + 1);
        setFlippedCards([]);

        addExperience(5, 'Par encontrado no jogo da memória!');

        // Verificar se terminou
        if (matchedPairs + 1 === cards.length / 2) {
          finishGame();
        }
      } else {
        // Não é par
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === card1Id || c.id === card2Id ? { ...c, flipped: false } : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const finishGame = () => {
    setGameFinished(true);
    
    if (timeElapsed < 90) {
      addExperience(20, 'Bônus: Jogo da memória em menos de 90s!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SimpleNavigation />
        <main id="main-content" tabIndex={-1} className="container mx-auto p-6 flex items-center justify-center min-h-[80vh] outline-none">
          <p className="text-muted-foreground">Preparando jogo...</p>
        </main>
      </div>
    );
  }

  if (gameFinished) {
    return (
      <div className="min-h-screen bg-background">
        <SimpleNavigation />
        <main id="main-content" tabIndex={-1} className="container mx-auto p-6 max-w-2xl outline-none">
          <Card role="status" aria-live="polite" className="border-l-4 border-success shadow-soft p-8 text-center">
            <Trophy className="h-16 w-16 text-success mx-auto mb-4" aria-hidden="true" />
            <h1 className="text-3xl font-bold mb-4">Parabéns!</h1>
            <div className="space-y-2 mb-6">
              <p className="text-xl">Tempo: {timeElapsed}s</p>
              <p className="text-xl">Movimentos: {moves}</p>
              <p className="text-muted-foreground">
                Você ganhou {matchedPairs * 5 + (timeElapsed < 90 ? 20 : 0)} XP!
              </p>
            </div>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => navigate(-1)}>Voltar</Button>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Jogar Novamente
              </Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-medium focus:shadow-md"
      >
        Pular para o conteúdo principal
      </a>
      <SimpleNavigation />
      
      <main id="main-content" tabIndex={-1} className="container mx-auto p-6 outline-none">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <h1 className="text-4xl font-bold">Jogo da Memória</h1>
          <div className="flex gap-6 items-center">
            <div className="flex items-center gap-2" aria-label={`Tempo decorrido: ${timeElapsed} segundos`}>
              <Timer className="h-5 w-5 text-primary" aria-hidden="true" />
              <span className="text-xl font-bold">{timeElapsed}s</span>
            </div>
            <span className="text-muted-foreground">
              Movimentos: {moves}
            </span>
            <span className="text-muted-foreground">
              Pares: {matchedPairs}/{cards.length / 2}
            </span>
          </div>
        </div>

        <div aria-live="polite" className="sr-only">
          {matchedPairs > 0
            ? `${matchedPairs} de ${cards.length / 2} pares encontrados.`
            : ''}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" role="grid" aria-label="Tabuleiro do jogo da memória">
          {cards.map((card, index) => (
            <button
              key={card.id}
              type="button"
              disabled={card.matched}
              aria-label={`Carta ${index + 1}${
                card.matched
                  ? `, par encontrado: ${card.content}`
                  : card.flipped
                  ? `, revelada: ${card.content}`
                  : ', oculta. Pressione Enter ou Espaço para virar'
              }`}
              className={`rounded-xl border border-l-4 bg-card text-card-foreground shadow-soft cursor-pointer transition-all min-h-[150px] flex items-center justify-center p-4 text-center ${
                card.matched 
                  ? 'border-success bg-success/10 cursor-default' 
                  : card.flipped 
                  ? 'border-primary bg-primary/10' 
                  : 'border-muted hover:shadow-medium'
              }`}
              onClick={() => handleCardClick(card.id)}
            >
              {card.flipped || card.matched ? (
                <span className="text-center text-sm font-medium">
                  {card.content}
                </span>
              ) : (
                <span className="text-4xl" aria-hidden="true">🎴</span>
              )}
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
