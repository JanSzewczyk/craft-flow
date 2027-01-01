import type { ImageProps } from "next/image";
import * as React from "react";

type Props = Omit<ImageProps, "src"> & { src: string };

export default function Image({ src, alt, width, height, fill, style, className }: Props) {
  if (fill) {
    return (
      <img
        alt={alt}
        className={className}
        src={src}
        style={{ height: "100%", objectFit: "cover", width: "100%", ...style }}
      />
    );
  }
  return (
    <img alt={alt} className={className} height={height as number} src={src} style={style} width={width as number} />
  );
}
