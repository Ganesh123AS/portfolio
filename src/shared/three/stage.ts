import { Color, Fog, PerspectiveCamera, Scene, WebGLRenderer } from "three";

const lowerRatios = [1, 0.75] as const;

export interface StageOptions {
  readonly sharpest: number;
  readonly sky: string;
  readonly fog: { readonly near: number; readonly far: number };
  readonly lens: { readonly fieldOfView: number; readonly farthest: number };
  readonly frame: (camera: PerspectiveCamera, aspect: number) => void;
}

export interface Stage {
  readonly renderer: WebGLRenderer;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  readonly render: () => void;
  readonly resize: (width: number, height: number) => void;
  readonly lowerQuality: () => void;
  readonly dispose: () => void;
}

export function createStage(canvas: HTMLCanvasElement, options: StageOptions): Stage {
  const { sharpest, sky, fog, lens, frame } = options;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(sharpest, window.devicePixelRatio));

  const scene = new Scene();
  scene.background = new Color(sky);
  scene.fog = new Fog(sky, fog.near, fog.far);
  const camera = new PerspectiveCamera(lens.fieldOfView, 1, 0.1, lens.farthest);
  let quality = 0;

  return {
    renderer,
    scene,
    camera,
    render: () => {
      renderer.render(scene, camera);
    },
    resize: (width, height) => {
      renderer.setSize(width, height, false);
      frame(camera, width / Math.max(1, height));
      camera.updateProjectionMatrix();
    },
    lowerQuality: () => {
      const ratio = lowerRatios[quality];
      if (ratio === undefined) return;
      quality += 1;
      if (ratio < renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
    },
    dispose: () => {
      renderer.dispose();
    },
  };
}
