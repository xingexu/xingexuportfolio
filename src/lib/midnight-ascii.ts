export const greeting = "hey, i'm zinger";

export function greetingMask(
  sampler: CanvasRenderingContext2D,
  fontFamily: string,
  columns: number,
  rows: number,
  cellAspect: number,
  widthFraction: number,
) {
  const font = `700 128px ${fontFamily}`;
  sampler.font = font;
  const metrics = sampler.measureText(greeting);
  const textWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const textHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  const width = Math.max(1, Math.floor(columns * widthFraction));
  const height = Math.max(1, Math.round(Math.min(rows * .24, width * cellAspect * textHeight / textWidth)));

  sampler.canvas.width = width;
  sampler.canvas.height = height;
  sampler.font = font;
  sampler.scale(width / textWidth, height / textHeight);
  sampler.fillText(greeting, metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent);
  const { data } = sampler.getImageData(0, 0, width, height);
  return { width, height, pixels: data };
}
