// The face half of the camera: MediaPipe's face model on the same video as the hands.
// It reports its own failures, so a face model that cannot run never stops the hands.
import { type Head, headFrom, type HeadReading, INITIAL_HEAD, NO_HEAD, recognizeHead } from "./head";

export interface FaceDetector {
  detect(video: HTMLVideoElement, t: number): Head | null;
  close(): void;
}

export async function mediapipeFaceDetector(wasmUrl: string, modelUrl: string): Promise<FaceDetector> {
  const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks(wasmUrl);
  const create = (delegate: "GPU" | "CPU") =>
    FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: modelUrl, delegate },
      runningMode: "VIDEO",
      numFaces: 1,
      outputFacialTransformationMatrixes: true,
    });
  const landmarker = await create("GPU").catch(() => create("CPU"));
  return {
    detect: (video, t) => {
      const found = landmarker.detectForVideo(video, t);
      const landmarks = found.faceLandmarks[0];
      const matrix = found.facialTransformationMatrixes[0]?.data;
      return landmarks && matrix ? headFrom(matrix, landmarks) : null;
    },
    close: () => landmarker.close(),
  };
}

export interface HeadReader {
  read(video: HTMLVideoElement, t: number): HeadReading;
  close(): void;
}

/** A head reader over a detector. `onError` hears the one failure that ends head tracking. */
export function headReader(detector: FaceDetector, onError: (error: unknown) => void): HeadReader {
  let state = INITIAL_HEAD;
  let open: FaceDetector | null = detector;
  const close = () => {
    open?.close();
    open = null;
  };
  return {
    read: (video, t) => {
      if (!open) return NO_HEAD;
      try {
        const [next, reading] = recognizeHead(state, t, open.detect(video, t));
        state = next;
        return reading;
      } catch (error) {
        close();
        onError(error);
        return NO_HEAD;
      }
    },
    close,
  };
}
