import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DecorativeBackdrop } from '@/components/skia/DecorativeBackdrop';
import { ProgressRing } from '@/components/skia/ProgressRing';
import { ShimmerCard } from '@/components/skia/Shimmer';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { colors, radius, shadow, spacing, type } from '@/constants/theme';
import { usePantry } from '@/context/PantryContext';
import { ingredientById, ingredientsIn, INGREDIENTS, Recipe, RECIPES } from '@/data/mockRecipes';

type Mode = 'now' | 'plan';

/** Staples most kitchens already have. */
const PANTRY_DEFAULTS = ['butter', 'garlic', 'onion'];

function matchFor(recipe: Recipe, have: Set<string>) {
  const missing = recipe.ingredients.filter((i) => !have.has(i));
  return { score: (recipe.ingredients.length - missing.length) / recipe.ingredients.length, missing };
}

export default function RecipesScreen() {
  const insets = useSafeAreaInsets();
  const { listings, favorites, reservations } = usePantry();

  // Ingredients from food you've reserved or favorited.
  const rescued = useMemo(() => {
    const ids = new Set([...favorites, ...reservations.filter((r) => r.status !== 'canceled').map((r) => r.listingId)]);
    return ingredientsIn(listings.filter((l) => ids.has(l.id)));
  }, [listings, favorites, reservations]);

  const [have, setHave] = useState<Set<string>>(() => new Set([...rescued, ...PANTRY_DEFAULTS]));
  const [mode, setMode] = useState<Mode>('now');
  const [openId, setOpenId] = useState<string | null>(null);
  const [thinking, setThinking] = useState(true);

  // Newly rescued ingredients get added automatically.
  useEffect(() => {
    setHave((h) => {
      const next = new Set(h);
      rescued.forEach((id) => next.add(id));
      return next.size === h.size ? h : next;
    });
  }, [rescued]);

  // Brief "AI is thinking" state whenever the ingredient list changes.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    setThinking(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setThinking(false), 700);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [have, mode]);

  const toggle = (id: string) =>
    setHave((h) => {
      const next = new Set(h);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const ideas = useMemo(() => {
    const scored = RECIPES.map((r) => ({ recipe: r, ...matchFor(r, have) })).sort((a, b) => b.score - a.score);
    return mode === 'now' ? scored.filter((s) => s.missing.length === 0 || s.score >= 0.75) : scored;
  }, [have, mode]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + spacing.lg, paddingBottom: spacing.xxxl, gap: spacing.lg }}
      showsVerticalScrollIndicator={false}>
      <DecorativeBackdrop height={insets.top + 220} />

      <View style={styles.pad}>
        <View style={styles.titleRow}>
          <Icon name="sparkles" size={22} color={colors.honey} />
          <Text style={type.display}>AI Recipes</Text>
        </View>
        <Text style={[type.body, { color: colors.inkSoft, marginTop: 4 }]}>
          Turn rescued ingredients into a meal tonight.
        </Text>
      </View>

      {/* Ingredients */}
      <View style={[styles.pad, { gap: spacing.sm }]}>
        <Text style={type.label}>Your ingredients · tap to add or remove</Text>
        <View style={styles.wrap}>
          {INGREDIENTS.map((ing) => (
            <Pressable
              key={ing.id}
              onPress={() => toggle(ing.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: have.has(ing.id) }}
              style={[styles.ing, have.has(ing.id) && styles.ingOn]}>
              <Text style={{ fontSize: 16 }}>{ing.emoji}</Text>
              <Text style={[styles.ingText, have.has(ing.id) && { color: colors.white }]}>{ing.label}</Text>
              {rescued.has(ing.id) && <View style={styles.rescuedDot} accessibilityLabel="rescued" />}
            </Pressable>
          ))}
        </View>
        <View style={styles.legendRow}>
          <View style={styles.rescuedDot} />
          <Text style={type.caption}>From food you reserved or saved</Text>
        </View>
      </View>

      {/* Mode */}
      <View style={[styles.pad, styles.wrap]}>
        <Chip label="Cook now" icon="clock" selected={mode === 'now'} onPress={() => setMode('now')} />
        <Chip label="Plan a meal" icon="calendar" selected={mode === 'plan'} onPress={() => setMode('plan')} />
      </View>

      {/* Ideas */}
      <View style={[styles.pad, { gap: spacing.md }]}>
        {thinking ? (
          <>
            <Text style={type.caption}>Finding recipes…</Text>
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
          </>
        ) : ideas.length === 0 ? (
          <View style={styles.card}>
            <Text style={type.heading}>Nothing ready to cook yet</Text>
            <Text style={[type.body, { color: colors.inkSoft }]}>
              Add a few more ingredients, or switch to “Plan a meal” to see what you’re missing.
            </Text>
          </View>
        ) : (
          ideas.map(({ recipe, score, missing }) => {
            const open = openId === recipe.id;
            const pct = Math.round(score * 100);
            return (
              <Pressable
                key={recipe.id}
                onPress={() => setOpenId(open ? null : recipe.id)}
                accessibilityRole="button"
                accessibilityLabel={`${recipe.title}, ${pct} percent match`}
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }]}>
                <View style={styles.recipeTop}>
                  <ProgressRing
                    progress={score}
                    size={64}
                    strokeWidth={7}
                    gradient={score === 1 ? [colors.sage300, colors.sage600] : [colors.honey, colors.terracotta]}
                    trackColor={score === 1 ? colors.sage50 : colors.honeySoft}>
                    <Text style={{ fontSize: 22 }}>{recipe.emoji}</Text>
                  </ProgressRing>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={type.heading}>{recipe.title}</Text>
                    <Text style={type.caption}>
                      {pct}% match · {recipe.minutes} min
                    </Text>
                    <Text style={[type.caption, { color: missing.length ? colors.terracotta : colors.sage600 }]}>
                      {missing.length ? `Missing ${missing.length}` : 'You have everything'}
                    </Text>
                  </View>
                  <Icon name="chevronRight" size={14} color={colors.inkMuted} style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }} />
                </View>

                {open && (
                  <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
                    {missing.length > 0 && (
                      <View style={styles.wrap}>
                        {missing.map((id) => {
                          const ing = ingredientById(id);
                          if (!ing) return null;
                          return (
                            <Pressable
                              key={id}
                              // Pantry staples can't be found on PantryShare; everything else opens Discover search.
                              disabled={ing.keywords.length === 0}
                              onPress={() => router.push({ pathname: '/', params: { q: ing.keywords[0] } })}
                              style={styles.missing}>
                              <Text style={styles.missingText}>
                                {ing.emoji} {ing.label}
                                {ing.keywords.length ? ' · find nearby' : ''}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                    {recipe.steps.map((s, i) => (
                      <View key={s} style={styles.step}>
                        <Text style={styles.stepNum}>{i + 1}</Text>
                        <Text style={[type.body, { flex: 1 }]}>{s}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  pad: { paddingHorizontal: spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  ing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.sage100,
  },
  ingOn: { backgroundColor: colors.sage700, borderColor: colors.sage700 },
  ingText: { fontSize: 14, fontWeight: '600', color: colors.sage700 },
  rescuedDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.honey },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  card: {
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  recipeTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  missing: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.terracottaSoft,
  },
  missingText: { fontSize: 13, fontWeight: '700', color: '#9A4128' },
  step: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    overflow: 'hidden',
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 12,
    fontWeight: '800',
    color: colors.white,
    backgroundColor: colors.sage600,
  },
});
