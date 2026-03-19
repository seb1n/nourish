import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '@/lib/constants';
import { usePantryStore } from '@/lib/store';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import type { ScannedIngredient } from '@/lib/types';

function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.8) return Colors.success;
  if (confidence >= 0.5) return Colors.warning;
  return Colors.error;
}

function getConfidenceLabel(confidence: number): string {
  if (confidence >= 0.8) return 'High';
  if (confidence >= 0.5) return 'Medium';
  return 'Low';
}

export default function ScanScreen() {
  const { scanning, scannedIngredients, scanImage, saveToPantry, setScannedIngredients } =
    usePantryStore();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const pickImage = async (useCamera: boolean) => {
    try {
      const method = useCamera
        ? ImagePicker.launchCameraAsync
        : ImagePicker.launchImageLibraryAsync;

      const result = await method({
        mediaTypes: ['images'],
        quality: 0.8,
        base64: true,
        allowsEditing: true,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        setScannedIngredients([]);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to pick image');
    }
  };

  const handleAnalyze = async () => {
    if (!imageUri) return;
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1] || result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      await scanImage(base64);
    } catch (e: any) {
      Alert.alert('Scan Failed', e.message || 'Could not analyze the image. Please try again.');
    }
  };

  const handleSave = async () => {
    if (scannedIngredients.length === 0) return;
    setSaving(true);
    try {
      await saveToPantry(scannedIngredients, imageUri ?? undefined);
      Alert.alert('Saved!', 'Ingredients have been added to your pantry.');
      handleReset();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to save ingredients.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setImageUri(null);
    setScannedIngredients([]);
  };

  const hasResults = scannedIngredients.length > 0;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIconWrap}>
            <Ionicons name="scan" size={28} color={Colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Scan Your Ingredients</Text>
          <Text style={styles.headerDesc}>
            Take a photo of your ingredients and our AI will identify them with nutritional info.
          </Text>
        </View>

        {/* Image Preview or Capture Buttons */}
        {!imageUri ? (
          <View style={styles.captureSection}>
            <Button
              title="Take Photo"
              onPress={() => pickImage(true)}
              icon={<Ionicons name="camera" size={20} color="#FFFFFF" />}
              style={styles.captureBtn}
            />
            <Button
              title="Choose from Gallery"
              onPress={() => pickImage(false)}
              variant="outline"
              icon={<Ionicons name="images-outline" size={20} color={Colors.primary} />}
              style={styles.captureBtn}
            />
          </View>
        ) : (
          <View style={styles.previewSection}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} />

            {!hasResults && !scanning && (
              <Button
                title="Analyze Ingredients"
                onPress={handleAnalyze}
                icon={<Ionicons name="sparkles" size={18} color="#FFFFFF" />}
                style={styles.analyzeBtn}
              />
            )}

            {scanning && (
              <View style={styles.scanningWrap}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.scanningText}>Analyzing ingredients...</Text>
              </View>
            )}
          </View>
        )}

        {/* Results */}
        {hasResults && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>
              Found {scannedIngredients.length} Ingredient
              {scannedIngredients.length !== 1 ? 's' : ''}
            </Text>

            {scannedIngredients.map((item: ScannedIngredient, idx: number) => (
              <Card key={`${item.name}-${idx}`} style={styles.ingredientCard}>
                <View style={styles.ingredientHeader}>
                  <Text style={styles.ingredientName}>{item.name}</Text>
                  <View
                    style={[
                      styles.confidenceBadge,
                      { backgroundColor: getConfidenceColor(item.confidence) + '18' },
                    ]}
                  >
                    <View
                      style={[
                        styles.confidenceDot,
                        { backgroundColor: getConfidenceColor(item.confidence) },
                      ]}
                    />
                    <Text
                      style={[
                        styles.confidenceText,
                        { color: getConfidenceColor(item.confidence) },
                      ]}
                    >
                      {getConfidenceLabel(item.confidence)}
                    </Text>
                  </View>
                </View>

                <View style={styles.nutrientGrid}>
                  <NutrientPill label="Calories" value={`${item.estimated_calories_per_100g}`} unit="/100g" />
                  <NutrientPill label="Protein" value={`${item.protein_g}g`} />
                  <NutrientPill label="Carbs" value={`${item.carbs_g}g`} />
                  <NutrientPill label="Fat" value={`${item.fat_g}g`} />
                </View>
              </Card>
            ))}

            <View style={styles.actionRow}>
              <Button
                title="Save to Pantry"
                onPress={handleSave}
                loading={saving}
                style={styles.actionBtn}
                icon={<Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />}
              />
              <Button
                title="Scan Another"
                onPress={handleReset}
                variant="outline"
                style={styles.actionBtn}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function NutrientPill({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <View style={styles.nutrientPill}>
      <Text style={styles.nutrientValue}>
        {value}
        {unit && <Text style={styles.nutrientUnit}>{unit}</Text>}
      </Text>
      <Text style={styles.nutrientLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.lightBg,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  headerIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#DCEEE3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.dark,
    letterSpacing: -0.3,
  },
  headerDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textLight,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 10,
  },

  captureSection: {
    gap: 12,
  },
  captureBtn: {
    height: 56,
  },

  previewSection: {
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    backgroundColor: Colors.gray[100],
  },
  analyzeBtn: {
    marginTop: 16,
    width: '100%',
  },

  scanningWrap: {
    alignItems: 'center',
    marginTop: 24,
    gap: 12,
  },
  scanningText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },

  resultsSection: {
    marginTop: 24,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark,
    marginBottom: 14,
  },

  ingredientCard: {
    marginBottom: 12,
  },
  ingredientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ingredientName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark,
    textTransform: 'capitalize',
    flex: 1,
  },
  confidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 5,
  },
  confidenceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  confidenceText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  nutrientGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  nutrientPill: {
    flex: 1,
    backgroundColor: Colors.lightBg,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  nutrientValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.dark,
  },
  nutrientUnit: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.textLight,
  },
  nutrientLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textLight,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  actionRow: {
    gap: 12,
    marginTop: 20,
  },
  actionBtn: {},
});
