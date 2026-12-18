import * as Haptics from "expo-haptics";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { Alert, Platform } from "react-native";
import { ConfettiAnimation } from "@/components/ConfettiAnimation";
import { DetectionResultModal } from "@/components/DetectionResultModal";
import { ScanningOverlay } from "@/components/ScanningOverlay";
import { useCollection } from "@/context/CollectionContext";
import {
  useDetectDogBreed,
  useGetDogBreeds,
  useRecordCollection,
} from "@workspace/api-client-react";
import type { DetectBreedResult, DogBreed } from "@workspace/api-client-react";
import { detectBreedOnDevice } from "@/lib/BreedModel";

export interface LiveCameraPhoto {
  uri: string;
  base64?: string;
  width?: number;
  height?: number;
}

/** One breed match. A photo can have several (two dogs, or a close call). */
export interface ScanMatch {
  breedId: string;
  breedName: string;
  confidence: number;
  description: string;
}

// Longest side of the image we run detection on. The model only sees
// 384×384, so 1024 keeps plenty of detail while staying ~150 KB to upload.
const SCAN_MAX_SIDE = 1024;

/**
 * Downscale natively before anything touches the pixels in JS.
 * A raw camera photo is 12–48 MP; decoding that in JS (jpeg-js) needs
 * 50–200 MB and iOS kills the app. This was the "crash after taking a photo".
 */
async function prepareScanImage(asset: LiveCameraPhoto): Promise<string> {
  const w = asset.width ?? 0;
  const h = asset.height ?? 0;
  const alreadySmall = w > 0 && h > 0 && Math.max(w, h) <= SCAN_MAX_SIDE;
  const actions: ImageManipulator.Action[] = alreadySmall
    ? []
    : [{ resize: w >= h ? { width: SCAN_MAX_SIDE } : { height: SCAN_MAX_SIDE } }];
  const out = await ImageManipulator.manipulateAsync(asset.uri, actions, {
    compress: 0.85,
    format: ImageManipulator.SaveFormat.JPEG,
    base64: true,
  });
  if (!out.base64) throw new Error("no base64 from manipulator");
  return out.base64;
}

// On-device multi-dog heuristic: the classifier sees the whole photo, so two
// different dogs split the probability between two breeds.
const DEVICE_ACCEPT = 0.6;
const DEVICE_PAIR_MIN_SECOND = 0.25;
const DEVICE_PAIR_MIN_SUM = 0.7;

interface ScanContextValue {
  openScan: () => void;
  openCameraScan: () => void;
  registerCameraCapture: (capture: () => Promise<LiveCameraPhoto | undefined>) => () => void;
  isScanning: boolean;
  xpMessage: string;
  confettiActive: boolean;
}

const ScanContext = createContext<ScanContextValue>({
  openScan: () => {},
  openCameraScan: () => {},
  registerCameraCapture: () => () => {},
  isScanning: false,
  xpMessage: "",
  confettiActive: false,
});

export function useScan() {
  return useContext(ScanContext);
}

function isHeicBase64(b64: string): boolean {
  try {
    const bytes = atob(b64.slice(0, 12));
    return bytes.slice(4, 8) === "ftyp";
  } catch {
    return false;
  }
}

const ERROR_RESULT: DetectBreedResult = {
  isDog: false,
  breedId: "",
  breedName: "",
  confidence: 0,
  description: "",
};

export function ScanProvider({ children }: { children: React.ReactNode }) {
  const { addDog, isCollected } = useCollection();
  const { data: allBreeds } = useGetDogBreeds();
  const detectMutation = useDetectDogBreed();
  const recordCollection = useRecordCollection();

  const [detecting, setDetecting] = useState(false);
  const [usingGptFallback, setUsingGptFallback] = useState(false);
  const [imageUri, setImageUri] = useState("");
  const [originalUri, setOriginalUri] = useState("");
  const [result, setResult] = useState<DetectBreedResult | null>(null);
  const [matchedBreed, setMatchedBreed] = useState<DogBreed | null>(null);
  const [matches, setMatches] = useState<ScanMatch[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [xpMessage, setXpMessage] = useState("");
  const confettiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cameraCaptureRef = useRef<(() => Promise<LiveCameraPhoto | undefined>) | null>(null);
  const scanIdRef = useRef(0);

  const showError = useCallback((message: string, uri = "") => {
    setResult({ ...ERROR_RESULT, description: message });
    setMatchedBreed(null);
    setMatches([]);
    setSavedIds([]);
    setImageUri(uri);
    setDetecting(false);
    setUsingGptFallback(false);
    setModalVisible(true);
  }, []);

  const handleCollect = useCallback(async () => {
    if (!result || !matchedBreed || !result.breedId) return;
    const { isNew, xpGained } = await addDog({
      breedId: result.breedId,
      breedName: result.breedName,
      imageUri: originalUri || imageUri,
      collectedAt: new Date().toISOString(),
      confidence: result.confidence,
      description: result.description,
      rarity: matchedBreed.rarity,
    });
    setSavedIds((prev) => [...prev, result.breedId]);
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
    if (isNew) {
      setXpMessage(`+${xpGained} XP · New breed!`);
      setConfettiActive(true);
      if (confettiTimer.current) clearTimeout(confettiTimer.current);
      confettiTimer.current = setTimeout(() => {
        setConfettiActive(false);
        setXpMessage("");
      }, 3500);
      // Sync to leaderboard backend
      try {
        await recordCollection.mutateAsync({ data: { xpDelta: xpGained } });
      } catch (e) {
        console.error("Leaderboard sync failed:", e);
      }
    }
    // More than one pup in the photo: keep the card open so they can
    // tap the next match and collect it too.
    if (matches.length < 2) setModalVisible(false);
  }, [result, matchedBreed, imageUri, originalUri, addDog, recordCollection, matches.length]);

  const findBreed = useCallback(
    (id: string) => (id && allBreeds ? (allBreeds.find((b) => b.id === id) ?? null) : null),
    [allBreeds],
  );

  const selectMatch = useCallback(
    (breedId: string) => {
      const m = matches.find((x) => x.breedId === breedId);
      if (!m) return;
      const breed = findBreed(m.breedId);
      setResult({
        isDog: true,
        breedId: m.breedId,
        breedName: breed?.name ?? m.breedName,
        confidence: m.confidence,
        description: breed?.description ?? m.description,
      });
      setMatchedBreed(breed);
      try { Haptics.selectionAsync(); } catch {}
    },
    [matches, findBreed],
  );

  function openScan() {
    if (Platform.OS === "web") {
      pickAndDetect(false);
      return;
    }
    Alert.alert("Scan a Dog", "How would you like to identify a breed?", [
      { text: "Take Photo", onPress: () => pickAndDetect(true) },
      { text: "Choose from Library", onPress: () => pickAndDetect(false) },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  const registerCameraCapture = useCallback(
    (capture: () => Promise<LiveCameraPhoto | undefined>) => {
      cameraCaptureRef.current = capture;
      return () => {
        if (cameraCaptureRef.current === capture) {
          cameraCaptureRef.current = null;
        }
      };
    },
    [],
  );

  async function processImage(asset: LiveCameraPhoto) {
    const scanId = ++scanIdRef.current;
    const isActiveScan = () => scanIdRef.current === scanId;
    let pickedUri = asset.uri;
    const clientStart = Date.now();
    let phase: string | null = null;
    const logTiming = (label: string) => {
      const ms = Date.now() - clientStart;
      // eslint-disable-next-line no-console
      console.log(`[DoggoDex] ${label}: ${ms}ms`);
    };
    try {
      const editOptions = Platform.OS === "web"
        ? {}
        : { allowsEditing: true as const, aspect: [1, 1] as [number, number] };
      setOriginalUri(asset.uri);
      logTiming("photo captured");

      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {}

      let base64Data: string;
      let displayUri = asset.uri;

      // Native: downscale to ≤1024 px natively first (see prepareScanImage).
      // Use the file URI for display — NOT the base64 string. Passing a big
      // base64 data URI as a React prop chokes the JS bridge and freezes the app.
      if (Platform.OS !== "web") {
        phase = "downscale";
        try {
          base64Data = await prepareScanImage(asset);
        } catch (e) {
          console.warn("[DoggoDex] downscale failed", e);
          showError("Could not read this photo. Please try another one.", pickedUri);
          return;
        }
        displayUri = asset.uri; // file:// URI — lightweight, renders fine on native
        logTiming("downscale done");
      } else {
        // Web: resize to 1024 via manipulator for the server API.
        try {
          phase = "manip";
          const manip = await ImageManipulator.manipulateAsync(
            asset.uri,
            [{ resize: { width: 1024, height: 1024 } }],
            { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG, base64: true },
          );
          if (!manip.base64) throw new Error("no base64");
          base64Data = manip.base64;
          displayUri = `data:image/jpeg;base64,${manip.base64}`;
        } catch {
          try {
            phase = "heic";
            const heic2any = (await import("heic2any")).default;
            const resp = await fetch(asset.uri);
            const heicBlob = await resp.blob();
            const converted = await (heic2any as (opts: unknown) => Promise<Blob | Blob[]>)({
              blob: heicBlob,
              toType: "image/jpeg",
              quality: 0.82,
            });
            const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
            displayUri = await new Promise<string>((res, rej) => {
              const fr = new FileReader();
              fr.onload = () => res(fr.result as string);
              fr.onerror = rej;
              fr.readAsDataURL(jpegBlob);
            });
            base64Data = displayUri.split(",")[1] ?? "";
            if (!base64Data) throw new Error("empty base64 after heic2any");
          } catch {
            if (!asset.base64) {
              showError("Could not read this image. Please try a different photo.", pickedUri);
              return;
            }
            base64Data = asset.base64;
          }
        }
        logTiming(`${phase} done`);
      }
      if (!isActiveScan()) return;
      setImageUri(displayUri);
      setDetecting(true);
      setUsingGptFallback(false);

      let res: DetectBreedResult | null = null;
      let found: ScanMatch[] = [];
      let deviceRan = false;

      // Native: try the on-device TFLite model first, but accuracy-first —
      // only trust it when confident; otherwise defer to the server.
      if (Platform.OS !== "web") {
        try {
          phase = "device-detect";
          const deviceRes = await detectBreedOnDevice(base64Data);
          if (!isActiveScan()) return;
          deviceRan = !!deviceRes;
          const cands = (deviceRes?.candidates ?? []).filter((c) => !!c.breedId);
          const [first, second] = cands;
          const confidentSingle = !!first && first.confidence >= DEVICE_ACCEPT;
          // Two breeds sharing the vote → most likely two different dogs.
          const likelyPair =
            !!first && !!second &&
            second.confidence >= DEVICE_PAIR_MIN_SECOND &&
            first.confidence + second.confidence >= DEVICE_PAIR_MIN_SUM;
          if (deviceRes?.isDog && first && (confidentSingle || likelyPair)) {
            found = cands
              .filter((c) => c === first || c.confidence >= DEVICE_PAIR_MIN_SECOND)
              .map((c) => ({ ...c, description: `Looks like a ${c.breedName}!` }));
            res = { isDog: true, ...found[0] } as DetectBreedResult;
            logTiming(`detect done (on-device, ${found.length} match)`);
          }
        } catch {
          // fall through to server
        }
      }

      try {
        if (!res) {
          // Server pipeline: proper image handling + GPT Vision fallback.
          phase = "detect";
          setUsingGptFallback(true);
          res = await detectMutation.mutateAsync({
            // skipModel: the phone already ran the same breed model, so the
            // server goes straight to the deeper check instead of repeating it.
            data: {
              imageBase64: base64Data,
              mimeType: "image/jpeg",
              ...(deviceRan ? { skipModel: true } : {}),
            } as { imageBase64: string; mimeType: string },
          });
          if (!isActiveScan()) return;
          logTiming("detect done (server)");
        }
      } catch (apiErr: unknown) {
        if (!isActiveScan()) return;
        let msg = "Could not analyze the image. Please try again.";
        if (apiErr && typeof apiErr === "object") {
          const anyErr = apiErr as Record<string, unknown>;
          const responseData =
            (anyErr["response"] as Record<string, unknown> | undefined)?.["data"] ??
            (anyErr["data"] as unknown);
          if (
            responseData &&
            typeof responseData === "object" &&
            typeof (responseData as Record<string, unknown>)["message"] === "string"
          ) {
            msg = (responseData as Record<string, unknown>)["message"] as string;
          } else if (typeof anyErr["message"] === "string") {
            msg = anyErr["message"] as string;
          }
        }
        showError(msg, pickedUri);
        return;
      }

      if (!isActiveScan()) return;

      if (found.length === 0 && res.isDog) {
        const others = ((res as { others?: ScanMatch[] }).others ?? []).filter((o) => !!o.breedId);
        found = [res as ScanMatch, ...others].filter(
          (m, i, arr) => arr.findIndex((x) => x.breedId === m.breedId) === i,
        );
      }
      // Show the Dex's own breed name/description (model labels are raw).
      const primaryBreed = findBreed(res.breedId ?? "");
      setResult(
        primaryBreed
          ? { ...res, breedName: primaryBreed.name, description: res.description || primaryBreed.description }
          : res,
      );
      setMatchedBreed(primaryBreed);
      setMatches(
        found.map((m) => {
          const b = findBreed(m.breedId);
          return b ? { ...m, breedName: b.name } : m;
        }),
      );
      setSavedIds([]);
      logTiming("result ready");

      setDetecting(false);
      setUsingGptFallback(false);
      setModalVisible(true);
    } catch (err) {
      if (!isActiveScan()) return;
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      showError(msg, pickedUri);
    }
  }

  const cancelAnalysis = useCallback(() => {
    // Invalidate the request immediately. The underlying fetch may finish in
    // the background, but its response can no longer update this scan UI.
    scanIdRef.current += 1;
    setDetecting(false);
    setUsingGptFallback(false);
  }, []);

  async function pickAndDetect(fromCamera: boolean) {
    let pickedUri = "";
    try {
      const editOptions = Platform.OS === "web"
        ? {}
        : { allowsEditing: true as const, aspect: [1, 1] as [number, number] };

      if (fromCamera) {
        const { granted } = await ImagePicker.requestCameraPermissionsAsync();
        if (!granted) {
          showError("Camera access is required to scan dogs. Please enable it in Settings.");
          return;
        }
        const picked = await ImagePicker.launchCameraAsync({
          mediaTypes: "images",
          quality: 0.85,
          base64: Platform.OS === "web",
          ...editOptions,
        });
        if (picked.canceled || !picked.assets?.[0]) return;
        pickedUri = picked.assets[0].uri;
        await processImage({
          uri: picked.assets[0].uri,
          base64: picked.assets[0].base64 ?? undefined,
          width: picked.assets[0].width,
          height: picked.assets[0].height,
        });
      } else {
        const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!granted) {
          showError("Photo library access is required. Please enable it in Settings.");
          return;
        }
        const picked = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: "images",
          quality: 0.85,
          base64: Platform.OS === "web",
          ...editOptions,
        });
        if (picked.canceled || !picked.assets?.[0]) return;
        pickedUri = picked.assets[0].uri;
        await processImage({
          uri: picked.assets[0].uri,
          base64: picked.assets[0].base64 ?? undefined,
          width: picked.assets[0].width,
          height: picked.assets[0].height,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      showError(msg, pickedUri);
    }
  }

  async function openCameraScan() {
    if (Platform.OS === "web") {
      await pickAndDetect(false);
      return;
    }

    const capture = cameraCaptureRef.current;
    if (capture) {
      try {
        const photo = await capture();
        if (photo) {
          await processImage(photo);
          return;
        }
      } catch (err) {
        console.warn("[DoggoDex] live camera capture failed; opening camera picker", err);
      }
    }

    // Fallback for a camera preview that has not mounted yet or an older build.
    await pickAndDetect(true);
  }

  return (
    <ScanContext.Provider
      value={{
        openScan,
        openCameraScan,
        registerCameraCapture,
        isScanning: detecting,
        xpMessage,
        confettiActive,
      }}
    >
      {children}
      <ScanningOverlay
        visible={detecting}
        imageUri={imageUri}
        usingGptFallback={usingGptFallback}
        onCancel={cancelAnalysis}
      />
      <ConfettiAnimation active={confettiActive} />
      <DetectionResultModal
        visible={modalVisible}
        result={result}
        breed={matchedBreed}
        imageUri={imageUri}
        alreadyCollected={result ? isCollected(result.breedId ?? "") : false}
        matches={matches}
        savedIds={savedIds}
        onSelectMatch={selectMatch}
        onCollect={handleCollect}
        onClose={() => setModalVisible(false)}
      />
    </ScanContext.Provider>
  );
}
