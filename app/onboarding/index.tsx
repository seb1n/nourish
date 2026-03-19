import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/lib/constants';
import Button from '@/components/ui/Button';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const emojiScale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(emojiScale, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <LinearGradient colors={['#F0FAF4', '#FFFFFF']} style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.illustrationArea,
            { transform: [{ scale: emojiScale }] },
          ]}
        >
          <View style={styles.emojiCluster}>
            <Text style={styles.emojiLarge}>👨‍🍳</Text>
            <View style={styles.emojiRow}>
              <Text style={styles.emojiMedium}>🥑</Text>
              <Text style={styles.emojiMedium}>🍳</Text>
              <Text style={styles.emojiMedium}>🥗</Text>
            </View>
            <View style={styles.emojiRow}>
              <Text style={styles.emojiSmall}>🔥</Text>
              <Text style={styles.emojiSmall}>🌿</Text>
              <Text style={styles.emojiSmall}>✨</Text>
              <Text style={styles.emojiSmall}>💚</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.textBlock,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.appName}>NourishQuest</Text>
          <Text style={styles.tagline}>Learn to cook. Level up your health.</Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.bottom, { opacity: fadeAnim }]}>
        <Button
          title="Get Started"
          onPress={() => router.push('/onboarding/profile')}
          style={styles.ctaButton}
        />

        <TouchableOpacity
          onPress={() => router.push('/onboarding/auth')}
          activeOpacity={0.6}
          style={styles.signInLink}
        >
          <Text style={styles.signInText}>
            Already have an account?{' '}
            <Text style={styles.signInBold}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  illustrationArea: {
    width: width * 0.65,
    height: width * 0.65,
    borderRadius: (width * 0.65) / 2,
    backgroundColor: Colors.lightBg,
    borderWidth: 3,
    borderColor: Colors.primaryLight + '30',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  emojiCluster: {
    alignItems: 'center',
    gap: 6,
  },
  emojiLarge: {
    fontSize: 64,
  },
  emojiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  emojiMedium: {
    fontSize: 36,
  },
  emojiSmall: {
    fontSize: 24,
  },
  textBlock: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 17,
    fontWeight: '500',
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  bottom: {
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  ctaButton: {
    width: '100%',
  },
  signInLink: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  signInText: {
    fontSize: 15,
    color: Colors.textLight,
  },
  signInBold: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
