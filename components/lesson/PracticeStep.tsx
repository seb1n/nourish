import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/lib/constants';
import { PracticeStep as PracticeStepType } from '@/lib/types';
import Button from '@/components/ui/Button';

interface Props {
  step: PracticeStepType;
  onComplete: (skipped: boolean) => void;
}

export default function PracticeStep({ step, onComplete }: Props) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission needed',
        'Camera access is required to take a photo for this practice step.',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onComplete(false);
    }, 300);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.promptCard}>
          <View style={styles.promptHeader}>
            <Ionicons name="fitness" size={22} color={Colors.accent} />
            <Text style={styles.promptLabel}>Practice</Text>
          </View>
          <Text style={styles.promptText}>{step.prompt}</Text>
        </View>

        {step.requires_photo && (
          <View style={styles.photoSection}>
            {photoUri ? (
              <View style={styles.previewContainer}>
                <Image source={{ uri: photoUri }} style={styles.preview} />
                <TouchableOpacity
                  style={styles.retakeBtn}
                  onPress={handleTakePhoto}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera-reverse" size={18} color="#FFFFFF" />
                  <Text style={styles.retakeText}>Retake</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.cameraButton}
                onPress={handleTakePhoto}
                activeOpacity={0.7}
              >
                <View style={styles.cameraIconCircle}>
                  <Ionicons name="camera" size={32} color={Colors.primary} />
                </View>
                <Text style={styles.cameraText}>Take a Photo</Text>
                <Text style={styles.cameraSubtext}>
                  Show your completed practice
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Button
          title={step.requires_photo ? 'Submit Photo' : 'Mark Complete'}
          onPress={handleSubmit}
          disabled={step.requires_photo && !photoUri}
          loading={loading}
        />
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => onComplete(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  promptCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  promptLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  promptText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.dark,
    lineHeight: 26,
  },
  photoSection: {
    flex: 1,
    justifyContent: 'center',
  },
  cameraButton: {
    backgroundColor: Colors.lightBg,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cameraText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.dark,
    marginBottom: 4,
  },
  cameraSubtext: {
    fontSize: 14,
    color: Colors.textLight,
  },
  previewContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  preview: {
    width: '100%',
    height: 280,
    borderRadius: 20,
  },
  retakeBtn: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retakeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    paddingBottom: 8,
    backgroundColor: Colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textLight,
  },
});
