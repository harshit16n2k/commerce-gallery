export type LayoutRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export const toLayoutRect = (layout: {
  pageX: number;
  pageY: number;
  width: number;
  height: number;
}): LayoutRect => {
  'worklet';
  return {
    x: layout.pageX,
    y: layout.pageY,
    width: layout.width,
    height: layout.height,
  };
};
