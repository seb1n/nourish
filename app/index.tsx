import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore, useUserStore } from '@/lib/store';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '@/lib/constants';

export default function Index() {
  const router = useRouter();
  const { session } = useAuthStore();
  const { user, fetchUser } = useUserStore();

  useEffect(() => {
    async function route() {
      if (!session) {
        router.replace('/onboarding');
        return;
      }

      await fetchUser();
    }
    route();
  }, [session]);

  useEffect(() => {
    if (session && user) {
      router.replace('/(tabs)');
    } else if (session && user === null) {
      // User exists in auth but no profile yet
      useUserStore.getState().fetchUser().then(() => {
        const u = useUserStore.getState().user;
        if (u) {
          router.replace('/(tabs)');
        } else {
          router.replace('/onboarding/profile');
        }
      });
    }
  }, [session, user]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lightBg,
  },
});
