import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, type StyleProp, type TextStyle } from 'react-native';

interface Props {
  emoji: string;
  size?: number;
  /** Gentle looping pulse. */
  idle?: boolean;
  /** Increment to replay the bounce/wiggle. */
  playId?: number;
  bounceOnMount?: boolean;
  style?: StyleProp<TextStyle>;
}

export function AnimatedEmoji({
  emoji,
  size = 28,
  idle = false,
  playId = 0,
  bounceOnMount = false,
  style,
}: Props) {
  const bounce = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (playId === 0 && !bounceOnMount) return;
    bounce.setValue(1);
    rotate.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.spring(bounce, {
          toValue: 1.35,
          friction: 3,
          tension: 140,
          useNativeDriver: true,
        }),
        Animated.spring(bounce, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(rotate, { toValue: 1, duration: 70, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: -1, duration: 110, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 0, duration: 80, useNativeDriver: true }),
      ]),
    ]).start();
  }, [bounce, bounceOnMount, playId, rotate]);

  useEffect(() => {
    if (!idle) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(1);
    };
  }, [idle, pulse]);

  const spin = rotate.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-14deg', '14deg'],
  });

  return (
    <Animated.Text
      style={[
        styles.emoji,
        { fontSize: size, lineHeight: size + 6 },
        {
          transform: [{ scale: Animated.multiply(bounce, pulse) }, { rotate: spin }],
        },
        style,
      ]}
    >
      {emoji}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  emoji: {
    textAlign: 'center',
  },
});
