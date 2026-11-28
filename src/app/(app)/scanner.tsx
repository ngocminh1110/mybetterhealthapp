import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, EmptyState, LoadingView } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';
import { FOOD_BARCODE_TYPES, parseFoodBarcode } from '@/utils/barcode';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [message, setMessage] = useState<string>();

  // The camera sends many events per second. This ref makes sure we react only once.
  const handledRef = useRef(false);

  // 1. Still checking the permission
  if (!permission) return <LoadingView message="Starting camera..." />;

  // 2. No permission yet: explain why we need the camera and ask
  if (!permission.granted) {
    return (
      <EmptyState
        icon="camera-outline"
        title="Camera access needed"
        message={
          permission.canAskAgain
            ? 'Allow camera access to scan the barcode on a food package.'
            : 'Camera access is turned off. Please allow it in your phone settings.'
        }
        // If the user said "Don't ask again", the app cannot ask anymore -> open the phone settings
        actionTitle={permission.canAskAgain ? 'Allow camera' : 'Open settings'}
        onAction={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
      />
    );
  }

  /** Runs when the camera sees a barcode. */
  const handleScanned = ({ data }: BarcodeScanningResult) => {
    if (handledRef.current) return; // already handled one barcode

    const code = parseFoodBarcode(data);
    if (!code) {
      setMessage('This is not a food barcode. Try another code.');
      return;
    }

    handledRef.current = true;
    router.replace({ pathname: '/food/[code]', params: { code } });
  };

  // 3. Camera view with a frame in the middle
  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torchOn}
        barcodeScannerSettings={{ barcodeTypes: [...FOOD_BARCODE_TYPES] }}
        onBarcodeScanned={handleScanned}
      />

      {/* Dark overlay with the scan frame and help text (it does not block the camera) */}
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.frame} />
        <AppText color={colors.white} style={styles.hint}>
          {message ?? 'Point the camera at the barcode on the package'}
        </AppText>

        <View style={styles.buttons}>
          {/* Flashlight on / off, useful in a dark kitchen */}
          <Pressable
            onPress={() => setTorchOn((on) => !on)}
            accessibilityRole="button"
            accessibilityLabel={torchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
            style={styles.roundButton}>
            <Ionicons name={torchOn ? 'flash' : 'flash-off'} size={24} color={colors.white} />
          </Pressable>
          <Button title="Search by name" variant="secondary" onPress={() => router.replace('/search')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  // Covers the whole screen, on top of the camera
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
  // A wide rectangle, like the shape of a barcode
  frame: {
    width: '85%',
    aspectRatio: 1.8,
    borderWidth: 3,
    borderColor: colors.white,
    borderRadius: radius.lg,
  },
  hint: {
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  buttons: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  roundButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});