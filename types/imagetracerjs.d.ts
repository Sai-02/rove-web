declare module "imagetracerjs" {
  const tracer: {
    imagedataToSVG(
      image: ImageData,
      options: { numberofcolors: number; pathomit: number; viewbox: boolean },
    ): string;
  };
  export default tracer;
}
