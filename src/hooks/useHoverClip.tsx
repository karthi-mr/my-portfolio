import { type PointerEvent, type ReactElement, useState } from "react";

type HoverClip = {
  /** put on the element that has to be pointed at */
  handlers: { onPointerEnter: (event: PointerEvent) => void; onPointerLeave: () => void };
  /** the video, while it is wanted; lay it over the still image with `className` */
  clip: (className: string) => ReactElement | null;
};

/**
 * Plays a short silent clip while a mouse points at a card. It is downloaded only then. Touch screens, visitors who
 * turned motion off and visitors who save data keep the still image.
 */
export function useHoverClip(src: string | undefined): HoverClip {
  const [isWanted, setIsWanted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  function stop(): void {
    setIsWanted(false);
    setIsPlaying(false);
  }

  return {
    handlers: {
      onPointerEnter: event => {
        const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
        if (!src || event.pointerType !== "mouse" || connection?.saveData) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        setIsWanted(true);
      },
      onPointerLeave: stop,
    },
    clip: className => isWanted ? (
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setIsPlaying(true)}
        onError={stop}
        className={`${className} ${isPlaying ? "opacity-100" : "opacity-0"}`}
      />
    ) : null,
  };
}
