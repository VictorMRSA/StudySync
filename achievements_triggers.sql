-- ============================================================
-- SISTEMA DE CONQUISTAS - Triggers e Funções
-- Cole e execute no Supabase SQL Editor
-- ============================================================

-- ── Função auxiliar: garante que user_achievement existe e atualiza progresso ──
CREATE OR REPLACE FUNCTION public.upsert_achievement_progress(
  p_user_id UUID,
  p_key TEXT,
  p_progress INTEGER
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_achievement achievements%ROWTYPE;
  v_unlocked BOOLEAN := false;
  v_unlocked_at TIMESTAMPTZ := NULL;
BEGIN
  -- Busca definição da conquista
  SELECT * INTO v_achievement FROM achievements WHERE key = p_key;
  IF NOT FOUND THEN RETURN; END IF;

  -- Verifica se atingiu o requisito
  IF p_progress >= v_achievement.requirement_value THEN
    v_unlocked := true;
    v_unlocked_at := now();
  END IF;

  -- Upsert no user_achievements
  INSERT INTO user_achievements (user_id, achievement_id, current_progress, unlocked, unlocked_at)
  VALUES (p_user_id, v_achievement.id, p_progress, v_unlocked, v_unlocked_at)
  ON CONFLICT (user_id, achievement_id) DO UPDATE
    SET
      current_progress = GREATEST(user_achievements.current_progress, EXCLUDED.current_progress),
      unlocked = CASE WHEN user_achievements.unlocked THEN true ELSE EXCLUDED.unlocked END,
      unlocked_at = CASE WHEN user_achievements.unlocked_at IS NULL THEN EXCLUDED.unlocked_at ELSE user_achievements.unlocked_at END,
      updated_at = now();

  -- Se desbloqueou, concede XP ao usuário
  IF v_unlocked THEN
    UPDATE profiles
    SET experience_points = experience_points + v_achievement.xp_reward
    WHERE id = p_user_id
      AND NOT EXISTS (
        SELECT 1 FROM user_achievements
        WHERE user_id = p_user_id
          AND achievement_id = v_achievement.id
          AND unlocked = true
          AND updated_at < now() - interval '1 second'
      );
  END IF;
END;
$$;

-- ── CONQUISTA: Primeira Turma + Criador de Turmas ──
-- Dispara quando usuário cria uma nova turma
CREATE OR REPLACE FUNCTION public.check_class_achievements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  -- Conta turmas criadas pelo usuário
  SELECT COUNT(*) INTO v_count
  FROM classes
  WHERE created_by = NEW.created_by;

  -- Primeira Turma (1 turma)
  PERFORM upsert_achievement_progress(NEW.created_by, 'first_class', v_count);

  -- Criador de Turmas (5 turmas)
  PERFORM upsert_achievement_progress(NEW.created_by, 'class_creator', v_count);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_class_created_achievements ON public.classes;
CREATE TRIGGER on_class_created_achievements
  AFTER INSERT ON public.classes
  FOR EACH ROW EXECUTE FUNCTION public.check_class_achievements();


-- ── CONQUISTA: Compartilhador (10 materiais) + Mestre do Conhecimento (50) ──
-- Dispara quando usuário faz upload de material
CREATE OR REPLACE FUNCTION public.check_material_achievements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  -- Conta materiais enviados pelo usuário
  SELECT COUNT(*) INTO v_count
  FROM materials
  WHERE uploaded_by = NEW.uploaded_by;

  -- Compartilhador (10 materiais)
  PERFORM upsert_achievement_progress(NEW.uploaded_by, 'material_sharer', v_count);

  -- Mestre do Conhecimento (50 materiais)
  PERFORM upsert_achievement_progress(NEW.uploaded_by, 'knowledge_master', v_count);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_material_uploaded_achievements ON public.materials;
CREATE TRIGGER on_material_uploaded_achievements
  AFTER INSERT ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.check_material_achievements();


-- ── CONQUISTA: Nível 10 e Nível 25 ──
-- Dispara quando o nível do usuário muda no perfil
CREATE OR REPLACE FUNCTION public.check_level_achievements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.current_level IS DISTINCT FROM OLD.current_level THEN
    -- Nível 10
    PERFORM upsert_achievement_progress(NEW.id, 'level_10', NEW.current_level);
    -- Nível 25
    PERFORM upsert_achievement_progress(NEW.id, 'level_25', NEW.current_level);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_level_up_achievements ON public.profiles;
CREATE TRIGGER on_level_up_achievements
  AFTER UPDATE OF current_level ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.check_level_achievements();


-- ── CONQUISTA: Streak 7 dias + 30 dias + 100 dias ──
-- Dispara quando streak_days muda no perfil
CREATE OR REPLACE FUNCTION public.check_streak_achievements()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.streak_days IS DISTINCT FROM OLD.streak_days THEN
    -- Semana Perfeita (7 dias)
    PERFORM upsert_achievement_progress(NEW.id, '7_day_streak', NEW.streak_days);
    -- Dedicação Total (30 dias)
    PERFORM upsert_achievement_progress(NEW.id, '30_day_streak', NEW.streak_days);
    -- Lenda Viva (100 dias)
    PERFORM upsert_achievement_progress(NEW.id, '100_day_streak', NEW.streak_days);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_streak_update_achievements ON public.profiles;
CREATE TRIGGER on_streak_update_achievements
  AFTER UPDATE OF streak_days ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.check_streak_achievements();


-- ── Corrige progresso existente para todos os usuários ──
-- Roda uma vez para preencher conquistas de quem já usou o app
DO $$
DECLARE
  rec RECORD;
  v_class_count INTEGER;
  v_material_count INTEGER;
BEGIN
  FOR rec IN SELECT id, current_level, streak_days FROM profiles LOOP

    -- Classes
    SELECT COUNT(*) INTO v_class_count FROM classes WHERE created_by = rec.id;
    IF v_class_count > 0 THEN
      PERFORM upsert_achievement_progress(rec.id, 'first_class', v_class_count);
      PERFORM upsert_achievement_progress(rec.id, 'class_creator', v_class_count);
    END IF;

    -- Materials
    SELECT COUNT(*) INTO v_material_count FROM materials WHERE uploaded_by = rec.id;
    IF v_material_count > 0 THEN
      PERFORM upsert_achievement_progress(rec.id, 'material_sharer', v_material_count);
      PERFORM upsert_achievement_progress(rec.id, 'knowledge_master', v_material_count);
    END IF;

    -- Level
    IF rec.current_level > 1 THEN
      PERFORM upsert_achievement_progress(rec.id, 'level_10', rec.current_level);
      PERFORM upsert_achievement_progress(rec.id, 'level_25', rec.current_level);
    END IF;

    -- Streak
    IF rec.streak_days > 0 THEN
      PERFORM upsert_achievement_progress(rec.id, '7_day_streak', rec.streak_days);
      PERFORM upsert_achievement_progress(rec.id, '30_day_streak', rec.streak_days);
      PERFORM upsert_achievement_progress(rec.id, '100_day_streak', rec.streak_days);
    END IF;

  END LOOP;
END;
$$;

-- Garante que a policy de update do sistema também funciona via SECURITY DEFINER
ALTER POLICY "Sistema atualiza progresso update" ON public.user_achievements
  USING (true)
  WITH CHECK (true);
