import React, { useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StatusBar,
} from "react-native";
import { useCameraPermissions } from "expo-camera";
import { WebView } from "react-native-webview";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";

export const DEFAULT_AR_MARKER_URL =
  "https://res.cloudinary.com/dfp6ybsp3/image/upload/v1775114409/collos_w4hweo.jpg";
export const DEFAULT_AR_MODEL_URL =
  "https://res.cloudinary.com/dfp6ybsp3/image/upload/v1775281202/Hand_qlc7ma.glb";

export function buildMindARHtml(markerUrl, modelUrl, targets = null) {
  const targetList =
    Array.isArray(targets) && targets.length > 0
      ? targets
      : [{ title: '3D Model', markerUrl, modelUrl }];
  const targetsJson = JSON.stringify(targetList);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>AAkriti Marker-Based AR</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #000;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #ar-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
    #ar-container video {
      position: fixed !important;
      margin: 0 !important;
      max-width: none !important;
      max-height: none !important;
      z-index: 1 !important;
    }
    #ar-container canvas {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100% !important;
      height: 100% !important;
      background: transparent !important;
      z-index: 2 !important;
    }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/",
        "mindar-image-three": "https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image-three.prod.js"
      }
    }
  </script>
</head>
<body>
  <div id="ar-container"></div>

  <script type="module">
    import * as THREE from 'three';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import { MindARThree } from 'mindar-image-three';

    const TARGETS = ${targetsJson};

    const postToRN = (payload) => {
      try {
        window.ReactNativeWebView?.postMessage(JSON.stringify(payload));
      } catch {}
    };

    let mindarThree = null;
    let handPivot = null;
    const pivots = [];
    let userScaleMult = 1.0;
    let autoRotate = false;
    const baseRot = new THREE.Euler(Math.PI / 2, 0, Math.PI / 2);
    const basePos = new THREE.Vector3(0, 0, 0.16);

    async function compileMarkersToMindBlob(targetList) {
      postToRN({ type: 'status', phase: 'compiling', message: 'Preparing AR Marker...' });
      const { Compiler } = await import('https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js');

      const maxDim = targetList.length > 1 ? 384 : 640;
      const resizedImages = await Promise.all(
        targetList.map(async (target) => {
          const img = await new Promise((resolve, reject) => {
            const image = new Image();
            image.crossOrigin = 'anonymous';
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('Failed to load marker image: ' + (target.title || target.markerUrl)));
            image.src = target.markerUrl;
          });

          const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          return new Promise((resolve) => {
            const out = new Image();
            out.onload = () => resolve(out);
            out.src = canvas.toDataURL('image/jpeg', 0.9);
          });
        })
      );

      const compiler = new Compiler();
      await compiler.compileImageTargets(resizedImages, (progress) => {
        postToRN({ type: 'compile_progress', progress: Math.round(progress) });
      });

      const buffer = await compiler.exportData();
      const blob = new Blob([buffer], { type: 'application/octet-stream' });
      return URL.createObjectURL(blob);
    }

    async function startAR() {
      try {
        const mindBlobUrl = await compileMarkersToMindBlob(TARGETS);

        mindarThree = new MindARThree({
          container: document.querySelector('#ar-container'),
          imageTargetSrc: mindBlobUrl,
          maxTrack: 1,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
          filterMinCF: 0.01,
          filterBeta: 0.01,
          warmupTolerance: 2,
          missTolerance: 6,
        });

        const { renderer, scene, camera } = mindarThree;
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
        scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x334155, 1.1);
        scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
        dirLight.position.set(1.5, 3, 2.5);
        scene.add(dirLight);

        const loader = new GLTFLoader();
        let loadedCount = 0;

        TARGETS.forEach((target, idx) => {
          const anchor = mindarThree.addAnchor(idx);
          anchor.group.visible = false;

          anchor.onTargetFound = () => {
            anchor.group.visible = true;
            if (pivots[idx]) {
              handPivot = pivots[idx];
            }
            postToRN({ type: 'target_found', title: target.title || '' });
          };

          anchor.onTargetLost = () => {
            anchor.group.visible = false;
            postToRN({ type: 'target_lost' });
          };

          loader.load(
            target.modelUrl,
            (gltf) => {
              const model = gltf.scene;
              const box = new THREE.Box3().setFromObject(model);
              const center = box.getCenter(new THREE.Vector3());
              const size = box.getSize(new THREE.Vector3());
              const maxAxis = Math.max(size.x, size.y, size.z) || 1;
              const targetScale = 1.45 / maxAxis;

              const pivot = new THREE.Group();
              model.scale.setScalar(targetScale);
              model.position.set(
                -center.x * targetScale,
                -center.y * targetScale,
                -center.z * targetScale
              );
              pivot.add(model);
              pivot.rotation.copy(baseRot);
              pivot.position.copy(basePos);

              anchor.group.add(pivot);
              pivots[idx] = pivot;
              if (!handPivot) handPivot = pivot;

              loadedCount += 1;
              if (loadedCount === 1) {
                postToRN({ type: 'model_loaded' });
              }
            },
            undefined,
            (err) => {
              if (TARGETS.length === 1) {
                postToRN({ type: 'error', message: 'Failed to load 3D model: ' + (err?.message || 'Network error') });
              }
            }
          );
        });

        await mindarThree.start();
        postToRN({ type: 'ar_started' });

        const forceFullscreenMedia = () => {
          const sw = window.innerWidth;
          const sh = window.innerHeight;
          const video = document.querySelector('#ar-container video');
          if (video) {
            const vw = video.videoWidth || 480;
            const vh = video.videoHeight || 640;
            const scale = Math.max(sw / vw, sh / vh);
            const finalW = Math.ceil(vw * scale);
            const finalH = Math.ceil(vh * scale);
            const topPx = Math.round((sh - finalH) / 2) + 'px';
            const leftPx = Math.round((sw - finalW) / 2) + 'px';
            if (
              video.style.width !== finalW + 'px' ||
              video.style.height !== finalH + 'px' ||
              video.style.top !== topPx
            ) {
              video.style.setProperty('position', 'fixed', 'important');
              video.style.setProperty('width', finalW + 'px', 'important');
              video.style.setProperty('height', finalH + 'px', 'important');
              video.style.setProperty('top', topPx, 'important');
              video.style.setProperty('left', leftPx, 'important');
              video.style.setProperty('z-index', '1', 'important');
            }
          }
          const canvas = document.querySelector('#ar-container canvas');
          if (canvas) {
            if (canvas.style.width !== sw + 'px' || canvas.style.height !== sh + 'px') {
              canvas.style.setProperty('position', 'fixed', 'important');
              canvas.style.setProperty('top', '0px', 'important');
              canvas.style.setProperty('left', '0px', 'important');
              canvas.style.setProperty('width', sw + 'px', 'important');
              canvas.style.setProperty('height', sh + 'px', 'important');
              canvas.style.setProperty('background', 'transparent', 'important');
              canvas.style.setProperty('z-index', '2', 'important');
            }
          }
        };
        forceFullscreenMedia();
        const containerNode = document.getElementById('ar-container');
        const observer = new MutationObserver(forceFullscreenMedia);
        observer.observe(containerNode, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
        if (mindarThree.video) {
          mindarThree.video.addEventListener('loadedmetadata', forceFullscreenMedia);
          mindarThree.video.addEventListener('playing', forceFullscreenMedia);
        }
        window.addEventListener('resize', forceFullscreenMedia);

        renderer.setAnimationLoop(() => {
          if (autoRotate && handPivot) {
            handPivot.rotation.y += 0.015;
          }
          renderer.render(scene, camera);
        });
      } catch (err) {
        postToRN({
          type: 'error',
          message: err?.message || 'Unable to initialize AR camera or marker tracking.',
        });
      }
    }

    function applyZoom(mult) {
      if (!handPivot) return;
      userScaleMult = Math.min(3.5, Math.max(0.4, mult));
      handPivot.scale.setScalar(userScaleMult);
    }

    // Pinch-to-zoom & single-finger rotate gestures
    let lastDist = null;
    let lastTouch = null;
    const containerEl = document.getElementById('ar-container');
    containerEl.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        lastDist = Math.hypot(dx, dy);
      } else if (e.touches.length === 1) {
        lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    containerEl.addEventListener('touchmove', (e) => {
      if (!handPivot) return;
      if (e.touches.length === 2 && lastDist !== null) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (lastDist > 0) {
          applyZoom(userScaleMult * (dist / lastDist));
        }
        lastDist = dist;
      } else if (e.touches.length === 1 && lastTouch) {
        const dx = e.touches[0].clientX - lastTouch.x;
        const dy = e.touches[0].clientY - lastTouch.y;
        handPivot.rotation.y += dx * 0.012;
        handPivot.rotation.x += dy * 0.012;
        lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    containerEl.addEventListener('touchend', () => {
      lastDist = null;
      lastTouch = null;
    }, { passive: true });

    function handleCommand(event) {
      try {
        const msg = JSON.parse(event.data);
        if (msg.cmd === 'recenter' && handPivot) {
          userScaleMult = 1.0;
          autoRotate = false;
          handPivot.scale.setScalar(1.0);
          handPivot.position.copy(basePos);
          handPivot.rotation.copy(baseRot);
        } else if (msg.cmd === 'zoomIn') {
          applyZoom(userScaleMult * 1.25);
        } else if (msg.cmd === 'zoomOut') {
          applyZoom(userScaleMult * 0.8);
        } else if (msg.cmd === 'toggleRotate') {
          autoRotate = !autoRotate;
        }
      } catch {}
    }

    document.addEventListener('message', handleCommand);
    window.addEventListener('message', handleCommand);

    startAR();
  </script>
</body>
</html>`;
}

export default function ARViewer({
  markerUrl = DEFAULT_AR_MARKER_URL,
  modelUrl = DEFAULT_AR_MODEL_URL,
  modelName = "3D Model",
  targets = null,
  onClose,
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [arReady, setArReady] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [targetFound, setTargetFound] = useState(false);
  const [detectedTitle, setDetectedTitle] = useState("");
  const [compileProgress, setCompileProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);
  const webViewRef = useRef(null);

  const html = useMemo(
    () => buildMindARHtml(markerUrl, modelUrl, targets),
    [markerUrl, modelUrl, targets]
  );

  const sendCmd = (cmd) => {
    webViewRef.current?.postMessage(JSON.stringify({ cmd }));
  };

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#080c18" />
        <View style={styles.permissionCard}>
          <MaterialCommunityIcons
            name="augmented-reality"
            size={48}
            color={COLORS.primary}
          />
          <Text style={styles.permissionTitle}>Camera Permission Required</Text>
          <Text style={styles.permissionSub}>
            Allow camera access to scan the AR marker and render the 3D {modelName} model in real time.
          </Text>
          <TouchableOpacity
            style={styles.permissionBtn}
            onPress={requestPermission}
          >
            <Text style={styles.permissionBtnText}>Allow Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelLink} onPress={onClose}>
            <Text style={styles.cancelLinkText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <WebView
        ref={webViewRef}
        source={{ html, baseUrl: "https://localhost" }}
        style={styles.webview}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mixedContentMode="always"
        scrollEnabled={false}
        bounces={false}
        onMessage={(e) => {
          try {
            const msg = JSON.parse(e.nativeEvent.data);
            if (msg.type === "compile_progress") setCompileProgress(msg.progress);
            if (msg.type === "model_loaded") setModelLoaded(true);
            if (msg.type === "ar_started") setArReady(true);
            if (msg.type === "target_found") {
              setTargetFound(true);
              if (msg.title) setDetectedTitle(msg.title);
            }
            if (msg.type === "target_lost") {
              setTargetFound(false);
              setDetectedTitle("");
            }
            if (msg.type === "error") setErrorMsg(msg.message);
          } catch { }
        }}
      />

      {/* Top Status & Close Bar */}
      <View style={styles.topBar}>
        <View style={styles.statusPill}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: targetFound ? "#22C55E" : "#F59E0B" },
            ]}
          />
          <Text style={styles.statusText}>
            {targetFound
              ? detectedTitle
                ? `Detected: ${detectedTitle}`
                : "Marker Detected"
              : "Searching for Marker"}
          </Text>
        </View>

        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </View>




      {/* Loading Overlay */}
      {(!arReady || !modelLoaded) && !errorMsg && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingTitle}>
            {!arReady
              ? `Initializing AR Tracking... ${compileProgress}%`
              : `Loading ${modelName}...`}
          </Text>
        </View>
      )}

      {/* Error Overlay */}
      {errorMsg && (
        <View style={styles.loadingOverlay}>
          <Ionicons name="warning-outline" size={42} color="#EF4444" />
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.permissionBtn} onPress={onClose}>
            <Text style={styles.permissionBtnText}>Close</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom Recenter Control */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.recenterBtn}
          onPress={() => sendCmd("recenter")}
        >
          <Ionicons name="locate-outline" size={20} color="#fff" />
          <Text style={styles.recenterText}>Reset / Recenter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  webview: { flex: 1, backgroundColor: "#000" },
  centerContainer: {
    flex: 1,
    backgroundColor: "#080c18",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  permissionCard: {
    backgroundColor: "#111827",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    width: "100%",
    maxWidth: 340,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  permissionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 14,
    textAlign: "center",
  },
  permissionSub: {
    color: "#94A3B8",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  permissionBtn: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
  },
  permissionBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  cancelLink: { marginTop: 14, paddingVertical: 6 },
  cancelLinkText: { color: "#94A3B8", fontSize: 14, fontWeight: "600" },

  topBar: {
    position: "absolute",
    top: Platform.OS === "android" ? 40 : 52,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  statusText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },

  instructionWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    gap: 18,
  },
  reticleBox: { width: 220, height: 220 },
  corner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: COLORS.primary,
  },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 8 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 8 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 8 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 8 },
  instructionText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    backgroundColor: "rgba(0,0,0,0.68)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(8,12,24,0.88)",
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    gap: 14,
  },
  loadingTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  errorText: {
    color: "#FCA5A5",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },

  bottomBar: {
    position: "absolute",
    bottom: 28,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  zoomBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  recenterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.72)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  recenterText: { color: "#fff", fontSize: 14, fontWeight: "700" },
});
