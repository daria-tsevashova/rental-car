"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  Application,
  Assets,
  Container,
  DisplacementFilter,
  Sprite,
  Texture,
} from "pixi.js";
import styles from "./DepthParallaxHero.module.css";

export interface DepthParallaxSettings {
  strength: number;
  sensitivity: number;
  smoothing: number;
  mobileStrengthMultiplier?: number;
}

interface DepthParallaxHeroProps {
  imageSrc: string;
  imageAlt: string;
  depthMapSrc: string;
  imageRetinaSrc?: string;
  depthMapRetinaSrc?: string;
  settings: DepthParallaxSettings;
  priority?: boolean;
  children: React.ReactNode;
}

const FALLBACK_MOBILE_MULTIPLIER = 0.45;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function fitSpriteCover(sprite: Sprite, texture: Texture, width: number, height: number) {
  const textureWidth = texture.width;
  const textureHeight = texture.height;

  if (!textureWidth || !textureHeight || !width || !height) {
    return;
  }

  const containerRatio = width / height;
  const textureRatio = textureWidth / textureHeight;

  let nextWidth = width;
  let nextHeight = height;

  if (textureRatio > containerRatio) {
    nextHeight = height;
    nextWidth = height * textureRatio;
  } else {
    nextWidth = width;
    nextHeight = width / textureRatio;
  }

  sprite.width = nextWidth;
  sprite.height = nextHeight;
  sprite.x = (width - nextWidth) / 2;
  sprite.y = (height - nextHeight) / 2;
}

export default function DepthParallaxHero({
  imageSrc,
  imageAlt,
  depthMapSrc,
  imageRetinaSrc,
  depthMapRetinaSrc,
  settings,
  priority = false,
  children,
}: DepthParallaxHeroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const fallbackImageSrc = imageRetinaSrc ?? imageSrc;

  useEffect(() => {
    const root = rootRef.current;
    const canvasHost = canvasHostRef.current;

    if (!root || !canvasHost) {
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    if (reducedMotionQuery.matches) {
      return;
    }

    let app: Application | null = null;
    let scene: Container | null = null;
    let foregroundSprite: Sprite | null = null;
    let depthSprite: Sprite | null = null;
    let displacementFilter: DisplacementFilter | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let animationFrameId = 0;
    let destroyed = false;

    const currentScale = { x: 0, y: 0 };
    const targetScale = { x: 0, y: 0 };

    const getEffectiveStrength = () => {
      const multiplier = coarsePointerQuery.matches
        ? settings.mobileStrengthMultiplier ?? FALLBACK_MOBILE_MULTIPLIER
        : 1;

      return settings.strength * multiplier;
    };

    const stopAnimation = () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const renderFrame = () => {
      animationFrameId = 0;

      if (!displacementFilter) {
        return;
      }

      const smoothing = clamp(settings.smoothing, 0.01, 0.3);

      currentScale.x += (targetScale.x - currentScale.x) * smoothing;
      currentScale.y += (targetScale.y - currentScale.y) * smoothing;

      displacementFilter.scale.set(currentScale.x, currentScale.y);

      const deltaX = Math.abs(targetScale.x - currentScale.x);
      const deltaY = Math.abs(targetScale.y - currentScale.y);

      if (deltaX > 0.01 || deltaY > 0.01) {
        animationFrameId = requestAnimationFrame(renderFrame);
      } else {
        currentScale.x = targetScale.x;
        currentScale.y = targetScale.y;
        displacementFilter.scale.set(currentScale.x, currentScale.y);
      }
    };

    const requestRender = () => {
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(renderFrame);
      }
    };

    const syncSprites = () => {
      if (!app || !foregroundSprite || !depthSprite) {
        return;
      }

      const { clientWidth, clientHeight } = canvasHost;

      if (!clientWidth || !clientHeight) {
        return;
      }

      app.renderer.resize(clientWidth, clientHeight);
      fitSpriteCover(foregroundSprite, foregroundSprite.texture, clientWidth, clientHeight);
      fitSpriteCover(depthSprite, depthSprite.texture, clientWidth, clientHeight);
      requestRender();
    };

    const resetTarget = () => {
      targetScale.x = 0;
      targetScale.y = 0;
      requestRender();
    };

    const updateTarget = (clientX: number, clientY: number) => {
      const rect = root.getBoundingClientRect();

      if (!rect.width || !rect.height) {
        return;
      }

      const localX = clamp(clientX - rect.left, 0, rect.width);
      const localY = clamp(clientY - rect.top, 0, rect.height);

      const normalizedX = (localX / rect.width - 0.5) * 2;
      const normalizedY = (localY / rect.height - 0.5) * 2;
      const sensitivityFactor = settings.sensitivity / 20;
      const easedX = clamp(normalizedX * sensitivityFactor, -1, 1);
      const easedY = clamp(normalizedY * sensitivityFactor, -1, 1);
      const edgeBoost = 0.72 + Math.max(Math.abs(easedX), Math.abs(easedY)) * 0.48;
      const strength = getEffectiveStrength();

      targetScale.x = -easedX * strength * edgeBoost;
      targetScale.y = -easedY * strength * edgeBoost;

      requestRender();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!event.isPrimary) {
        return;
      }

      updateTarget(event.clientX, event.clientY);
    };

    const handlePointerLeave = () => {
      resetTarget();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        resetTarget();
      }
    };

    const initPixi = async () => {
      try {
        const devicePixelRatio = window.devicePixelRatio || 1;
        const resolvedImageSrc = devicePixelRatio > 1.25 && imageRetinaSrc ? imageRetinaSrc : imageSrc;
        const resolvedDepthMapSrc =
          devicePixelRatio > 1.25 && depthMapRetinaSrc ? depthMapRetinaSrc : depthMapSrc;

        const pixiApp = new Application({
          width: Math.max(canvasHost.clientWidth, 1),
          height: Math.max(canvasHost.clientHeight, 1),
          backgroundAlpha: 0,
          antialias: true,
          autoDensity: true,
          resolution: Math.min(devicePixelRatio, 2),
        });

        const [imageTexture, depthTexture] = await Promise.all([
          Assets.load(resolvedImageSrc),
          Assets.load(resolvedDepthMapSrc),
        ]);

        if (destroyed) {
          pixiApp.destroy(true);
          return;
        }

        app = pixiApp;
        canvasHost.appendChild(pixiApp.view as HTMLCanvasElement);

        const nextScene = new Container();
        const nextForegroundSprite = new Sprite(imageTexture);
        const nextDepthSprite = new Sprite(depthTexture);
        const nextDisplacementFilter = new DisplacementFilter(nextDepthSprite);

        nextDisplacementFilter.scale.set(0, 0);
        nextDepthSprite.alpha = 0;

        nextScene.addChild(nextForegroundSprite);
        nextScene.filters = [nextDisplacementFilter];

        pixiApp.stage.addChild(nextScene);
        pixiApp.stage.addChild(nextDepthSprite);

        scene = nextScene;
        foregroundSprite = nextForegroundSprite;
        depthSprite = nextDepthSprite;
        displacementFilter = nextDisplacementFilter;

        syncSprites();

        resizeObserver = new ResizeObserver(() => {
          syncSprites();
        });

        resizeObserver.observe(canvasHost);
        root.addEventListener("pointermove", handlePointerMove);
        root.addEventListener("pointerleave", handlePointerLeave);
        coarsePointerQuery.addEventListener("change", resetTarget);
        reducedMotionQuery.addEventListener("change", handleMotionChange);
      } catch {
        stopAnimation();
      }
    };

    void initPixi();

    return () => {
      destroyed = true;
      stopAnimation();
      root.removeEventListener("pointermove", handlePointerMove);
      root.removeEventListener("pointerleave", handlePointerLeave);
      coarsePointerQuery.removeEventListener("change", resetTarget);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      resizeObserver?.disconnect();
      scene?.destroy({ children: true });
      depthSprite?.destroy();
      app?.destroy(true);
    };
  }, [depthMapRetinaSrc, depthMapSrc, imageRetinaSrc, imageSrc, settings]);

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.mediaLayer} aria-hidden="true">
        <Image
          src={fallbackImageSrc}
          alt={imageAlt}
          fill
          priority={priority}
          sizes="100vw"
          className={styles.fallbackImage}
        />
        <div ref={canvasHostRef} className={styles.canvasHost} />
        <div className={styles.tint} />
      </div>

      <div className={styles.content}>{children}</div>
    </div>
  );
}