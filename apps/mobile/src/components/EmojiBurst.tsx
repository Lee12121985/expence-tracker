import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

const COUNT = 12;
const EXTRA = ['✨', '🎉', '💚', '⭐'];

interface Particle {
  x: Animated.Value;
  y: Animated.Value;
  o: Animated.Value;
  s: Animated.Value;
  r: Animated.Value;
  glyph: string;
}

interface Props {
  emoji: string;
  active: boolean;
  onComplete?: () => void;
}

export function EmojiBurst({ emoji, active, onComplete }: Props) {
  const particles = useRef<Particle[]>(
    Array.from({ length: COUNT }, (_, i) => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      o: new Animated.Value(0),
      s: new Animated.Value(0.4),
      r: new Animated.Value(0),
      glyph: i % 3 === 0 ? EXTRA[i % EXTRA.length] : emoji,
    }))
  ).current;

  const glyphs = useMemo(
    () => particles.map((p, i) => (i % 3 === 0 ? EXTRA[i % EXTRA.length] : emoji)),
    [emoji, particles]
  );

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    const anims = particles.map((p, i) => {
      const drift = (Math.random() - 0.5) * 220;
      const rise = -(120 + Math.random() * 140);
      p.x.setValue(0);
      p.y.setValue(0);
      p.o.setValue(1);
      p.s.setValue(0.45);
      p.r.setValue(0);
      return Animated.parallel([
        Animated.timing(p.x, {
          toValue: drift,
          duration: 850 + i * 20,
          useNativeDriver: true,
        }),
        Animated.timing(p.y, {
          toValue: rise,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(p.o, {
          toValue: 0,
          duration: 700,
          delay: 280,
          useNativeDriver: true,
        }),
        Animated.spring(p.s, { toValue: 1.15, friction: 5, useNativeDriver: true }),
        Animated.timing(p.r, {
          toValue: (Math.random() - 0.5) * 2,
          duration: 900,
          useNativeDriver: true,
        }),
      ]);
    });

    Animated.stagger(28, anims).start(({ finished }) => {
      if (finished) onCompleteRef.current?.();
    });
  }, [active, particles]);

  if (!active) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((p, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.particle,
            {
              opacity: p.o,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                { scale: p.s },
                {
                  rotate: p.r.interpolate({
                    inputRange: [-1, 1],
                    outputRange: ['-40deg', '40deg'],
                  }),
                },
              ],
            },
          ]}
        >
          {glyphs[i]}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    bottom: '42%',
    left: '46%',
    fontSize: 26,
  },
});
