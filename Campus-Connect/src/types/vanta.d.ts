declare module 'vanta/dist/vanta.net.min' {
  type VantaOptions = {
    el: HTMLElement;
    THREE: typeof import('three');
    color?: number;
    backgroundColor?: number;
    points?: number;
    maxDistance?: number;
    spacing?: number;
    showDots?: boolean;
    mouseControls?: boolean;
    touchControls?: boolean;
    gyroControls?: boolean;
    minHeight?: number;
    minWidth?: number;
    scale?: number;
    scaleMobile?: number;
  };

  type VantaEffect = {
    destroy: () => void;
  };

  const NET: (options: VantaOptions) => VantaEffect;
  export default NET;
}
