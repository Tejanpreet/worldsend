/**
 * Screen 15 — Scan Cheque (`deposit/camera.tsx`)
 *
 * Owner: Member 3 (Ryan Dezall — Cheque Deposit & Camera)
 * Status: Complete
 * Phase 2 Reference: Sections 1.5, 1.6, 2.3, 4.1, 4.2 & Figures 22, 23, 24
 *
 * Full-screen modal accepting route param `side=front|back` and handling all
 * camera permission & fallback states:
 * - `unknown`: checks `Camera.getCameraPermissionsAsync()` on focus / app resume;
 *   requests permission once only when status is `undetermined`.
 * - `granted`: live `CameraView` (Fig. 22) with framing guide, 76 pt accessible
 *   "Take photo" capture button (JPEG quality 0.6), and photo-library fallback.
 * - Photo preview: "Check the photo" (Fig. 23) with Retake and Use Photo
 *   (saves URI to `DepositContext` and closes modal).
 * - `denied`: "Camera is off" (Fig. 24) with Open Settings (`Linking.openSettings()`)
 *   and Choose from photo library (never re-prompts automatically).
 * - `unavailable`: "We couldn't start the camera." with Choose from photo library.
 * - Photo library refusal: shows notice with Open Settings and Cancel.
 */

import { Camera, CameraView } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDeposit } from "@/context/DepositContext";

type CameraPermissionState = "unknown" | "granted" | "denied" | "unavailable";

export default function ScanChequeScreen() {
  const router = useRouter();
  const { side: rawSide } = useLocalSearchParams<{ side?: string }>();
  const side = rawSide === "back" ? "back" : "front";
  const sideHeading = side === "front" ? "Front of cheque" : "Back of cheque";

  const { setDraft } = useDeposit();
  const cameraRef = useRef<CameraView | null>(null);

  const [permissionStatus, setPermissionStatus] =
    useState<CameraPermissionState>("unknown");
  const [cameraReady, setCameraReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<{ uri: string } | null>(
    null
  );
  const [libraryDenied, setLibraryDenied] = useState(false);

  const syncPermission = useCallback(async (allowRequest: boolean) => {
    try {
      const current = await Camera.getCameraPermissionsAsync();
      if (current.granted) {
        setPermissionStatus((prev) =>
          prev === "unavailable" ? "unavailable" : "granted"
        );
        return;
      }

      if (current.status === "undetermined" && allowRequest) {
        const requested = await Camera.requestCameraPermissionsAsync();
        setPermissionStatus(requested.granted ? "granted" : "denied");
        return;
      }

      setPermissionStatus("denied");
    } catch {
      setPermissionStatus("unavailable");
    }
  }, []);

  // Check (and ask once if undetermined) whenever Scan Cheque comes into focus.
  useFocusEffect(
    useCallback(() => {
      syncPermission(true);
    }, [syncPermission])
  );

  // Re-check without re-prompting when returning from device Settings.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        syncPermission(false);
      }
    });
    return () => subscription.remove();
  }, [syncPermission]);

  const handleClose = () => {
    router.back();
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current || !cameraReady || capturing) {
      return;
    }

    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.6,
      });
      if (photo?.uri) {
        setCapturedPhoto({ uri: photo.uri });
      }
    } catch {
      setPermissionStatus("unavailable");
    } finally {
      setCapturing(false);
    }
  };

  const handleChooseFromLibrary = async () => {
    setLibraryDenied(false);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setLibraryDenied(true);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.6,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setCapturedPhoto({ uri: result.assets[0].uri });
      }
    } catch {
      setLibraryDenied(true);
    }
  };

  const handleUsePhoto = () => {
    if (!capturedPhoto) {
      return;
    }

    if (side === "front") {
      setDraft({ frontUri: capturedPhoto.uri });
    } else {
      setDraft({ backUri: capturedPhoto.uri });
    }
    router.back();
  };

  const handleOpenSettings = () => {
    Linking.openSettings();
  };

  // Figure 23 — Photo check preview
  if (capturedPhoto) {
    return (
      <SafeAreaView style={styles.darkContainer}>
        <View style={styles.darkHeader}>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Close camera"
            style={styles.iconButton}
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          <Text style={styles.darkHeaderTitle}>Check the photo</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.previewBody}>
          <View style={styles.previewFrame}>
            <Image
              source={{ uri: capturedPhoto.uri }}
              style={styles.previewImage}
              resizeMode="contain"
              accessibilityLabel={`${sideHeading} captured preview`}
            />
          </View>
          <Text style={styles.previewQuestion}>
            Is the whole cheque visible and easy to read?
          </Text>
        </View>

        <View style={styles.previewActions}>
          <Pressable
            onPress={() => setCapturedPhoto(null)}
            accessibilityRole="button"
            style={styles.retakeButton}
          >
            <Text style={styles.retakeButtonText}>Retake</Text>
          </Pressable>
          <Pressable
            onPress={handleUsePhoto}
            accessibilityRole="button"
            style={styles.usePhotoButton}
          >
            <Text style={styles.usePhotoButtonText}>Use Photo</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Checking initial permission status
  if (permissionStatus === "unknown") {
    return (
      <SafeAreaView style={styles.darkContainer}>
        <View style={styles.darkHeader}>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Close camera"
            style={styles.iconButton}
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          <Text style={styles.darkHeaderTitle}>{sideHeading}</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.centeredDark}>
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text style={styles.loadingText}>Checking camera access...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Figure 24 — Camera refused ("denied") or hardware failed ("unavailable")
  if (permissionStatus === "denied" || permissionStatus === "unavailable") {
    const isUnavailable = permissionStatus === "unavailable";

    return (
      <SafeAreaView style={styles.lightContainer}>
        <View style={styles.lightHeader}>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            style={styles.backLinkButton}
          >
            <Text style={styles.backLinkText}>‹ Back</Text>
          </Pressable>
        </View>

        <View style={styles.refusedBody}>
          <View style={styles.refusedIconBadge}>
            <View style={styles.refusedCameraOutline}>
              <View style={styles.refusedCameraLens} />
            </View>
          </View>

          <Text style={styles.refusedTitle}>
            {isUnavailable
              ? "We couldn't start the camera."
              : "Camera is off"}
          </Text>
          <Text style={styles.refusedSubtitle}>
            {isUnavailable
              ? "You can still deposit by choosing an existing cheque photo from your phone's library."
              : "We need your camera to photograph the cheque. You can turn it on in your phone's Settings."}
          </Text>

          <View style={styles.refusedButtons}>
            {!isUnavailable && (
              <Pressable
                onPress={handleOpenSettings}
                accessibilityRole="button"
                style={styles.primaryTealButton}
              >
                <Text style={styles.primaryTealButtonText}>Open Settings</Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleChooseFromLibrary}
              accessibilityRole="button"
              style={styles.secondaryOutlineButton}
            >
              <Text style={styles.secondaryOutlineButtonText}>
                Choose from photo library
              </Text>
            </Pressable>
          </View>

          <Text style={styles.helperNote}>
            You can also pick a photo you already took.
          </Text>

          {libraryDenied && (
            <View style={styles.libraryErrorCard}>
              <Text style={styles.libraryErrorText}>
                We need either the camera or a photo to deposit a cheque.
              </Text>
              <View style={styles.libraryErrorActions}>
                <Pressable
                  onPress={handleOpenSettings}
                  accessibilityRole="button"
                  style={styles.smallErrorLinkButton}
                >
                  <Text style={styles.smallTealLink}>Open Settings</Text>
                </Pressable>
                <Pressable
                  onPress={handleClose}
                  accessibilityRole="button"
                  style={styles.smallErrorLinkButton}
                >
                  <Text style={styles.smallSlateLink}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // Figure 22 — Live camera ("granted")
  return (
    <SafeAreaView style={styles.darkContainer}>
      <View style={styles.darkHeader}>
        <Pressable
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Close camera"
          style={styles.iconButton}
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
        <Text style={styles.darkHeaderTitle}>{sideHeading}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.cameraStage}>
        <View style={styles.cameraViewport}>
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing="back"
            onCameraReady={() => setCameraReady(true)}
            onMountError={() => setPermissionStatus("unavailable")}
          />
          <View pointerEvents="none" style={styles.frameOverlay}>
            <View style={styles.chequeFrameGuide} />
          </View>
        </View>

        <View style={styles.instructionBlock}>
          <Text style={styles.instructionPrimary}>
            Hold the cheque inside the frame.
          </Text>
          <Text style={styles.instructionSecondary}>
            Make sure all four corners are visible.
          </Text>
        </View>
      </View>

      {libraryDenied && (
        <View style={styles.darkLibraryNotice}>
          <Text style={styles.darkLibraryNoticeText}>
            We need either the camera or a photo to deposit a cheque.
          </Text>
          <View style={styles.libraryErrorActions}>
            <Pressable onPress={handleOpenSettings} accessibilityRole="button">
              <Text style={styles.darkNoticeLink}>Open Settings</Text>
            </Pressable>
            <Pressable
              onPress={() => setLibraryDenied(false)}
              accessibilityRole="button"
            >
              <Text style={styles.darkNoticeCancel}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.captureControls}>
        <Pressable
          onPress={handleTakePhoto}
          disabled={!cameraReady || capturing}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          accessibilityState={{ disabled: !cameraReady || capturing }}
          style={({ pressed }) => [
            styles.captureOuterRing,
            (!cameraReady || capturing) && styles.captureDisabled,
            pressed && styles.capturePressed,
          ]}
        >
          <View style={styles.captureInnerCircle} />
        </Pressable>

        <Pressable
          onPress={handleChooseFromLibrary}
          accessibilityRole="button"
          style={styles.libraryFallbackButton}
        >
          <Text style={styles.libraryFallbackText}>
            Choose from photo library
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  darkContainer: {
    flex: 1,
    backgroundColor: "#0B1418",
  },
  darkHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontSize: 22,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  darkHeaderTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerSpacer: {
    width: 44,
  },
  centeredDark: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
  },
  loadingText: {
    fontSize: 15,
    color: "#D5DEE4",
  },
  cameraStage: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 20,
  },
  cameraViewport: {
    width: "100%",
    aspectRatio: 1.55,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#10212B",
  },
  frameOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    padding: 14,
    justifyContent: "center",
  },
  chequeFrameGuide: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#FFFFFF",
  },
  instructionBlock: {
    alignItems: "center",
    gap: 4,
  },
  instructionPrimary: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  instructionSecondary: {
    fontSize: 13,
    color: "#D5DEE4",
    textAlign: "center",
  },
  captureControls: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 16,
  },
  captureOuterRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  captureInnerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
  },
  captureDisabled: {
    opacity: 0.45,
  },
  capturePressed: {
    transform: [{ scale: 0.95 }],
  },
  libraryFallbackButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  libraryFallbackText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#E6F4F1",
  },
  previewBody: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 18,
  },
  previewFrame: {
    width: "100%",
    aspectRatio: 1.55,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#10212B",
    borderWidth: 1,
    borderColor: "#52626D",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  previewQuestion: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  previewActions: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  retakeButton: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#D5DEE4",
    alignItems: "center",
    justifyContent: "center",
  },
  retakeButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  usePhotoButton: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  usePhotoButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  lightContainer: {
    flex: 1,
    backgroundColor: "#F5F8FA",
  },
  lightHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backLinkButton: {
    minHeight: 44,
    justifyContent: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 4,
  },
  backLinkText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F766E",
  },
  refusedBody: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 14,
  },
  refusedIconBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#E6F4F1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  refusedCameraOutline: {
    width: 32,
    height: 24,
    borderRadius: 5,
    borderWidth: 2.5,
    borderColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  refusedCameraLens: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#0F766E",
  },
  refusedTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#10212B",
    textAlign: "center",
  },
  refusedSubtitle: {
    fontSize: 16,
    color: "#52626D",
    textAlign: "center",
    lineHeight: 22,
  },
  refusedButtons: {
    alignSelf: "stretch",
    gap: 12,
    marginTop: 8,
  },
  primaryTealButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryTealButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  secondaryOutlineButton: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#0F766E",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryOutlineButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F766E",
  },
  helperNote: {
    fontSize: 13,
    color: "#52626D",
    textAlign: "center",
  },
  libraryErrorCard: {
    alignSelf: "stretch",
    backgroundColor: "#FDECEC",
    borderColor: "#B3261E",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginTop: 4,
  },
  libraryErrorText: {
    fontSize: 14,
    color: "#B3261E",
    fontWeight: "600",
    textAlign: "center",
  },
  libraryErrorActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
  },
  smallErrorLinkButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  smallTealLink: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F766E",
  },
  smallSlateLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#52626D",
  },
  darkLibraryNotice: {
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#10212B",
    borderWidth: 1,
    borderColor: "#B3261E",
    gap: 8,
  },
  darkLibraryNoticeText: {
    fontSize: 14,
    color: "#FFFFFF",
    textAlign: "center",
  },
  darkNoticeLink: {
    fontSize: 14,
    fontWeight: "700",
    color: "#E6F4F1",
  },
  darkNoticeCancel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#D5DEE4",
  },
});
