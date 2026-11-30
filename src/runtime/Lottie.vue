<template>
  <div ref="lottieAnimationContainer" v-bind="containerBindings" />
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from "vue";
import {
  animations,
  folderPath,
  autoFolderCreation,
  defaults,
} from "#build/lottie-animations";
import type { PropType } from "vue";

import Lottie from "lottie-web/build/player/esm/lottie.min.js";

import type {
  AnimationDirection,
  AnimationItem,
  AnimationSegment,
  LottieProps,
} from "./types";

// Define the props
const props = defineProps({
  name: {
    type: String as PropType<LottieProps["link"]>,
    required: false,
    default: "",
  },
  data: {
    type: Object as PropType<LottieProps["data"]>,
    required: false,
    default: () => ({}),
  },
  link: {
    type: String as PropType<LottieProps["link"]>,
    default: "",
  },
  loop: {
    type: [Boolean, Number] as PropType<LottieProps["loop"]>,
    default: (defaults as Partial<LottieProps>).loop ?? true,
  },
  autoplay: {
    type: Boolean as PropType<LottieProps["autoplay"]>,
    default: (defaults as Partial<LottieProps>).autoplay ?? true,
  },
  width: {
    type: [Number, String] as PropType<LottieProps["width"]>,
    default: (defaults as Partial<LottieProps>).width ?? "100%",
  },
  height: {
    type: [Number, String] as PropType<LottieProps["height"]>,
    default: (defaults as Partial<LottieProps>).height ?? "100%",
  },
  speed: {
    type: Number as PropType<LottieProps["speed"]>,
    default: (defaults as Partial<LottieProps>).speed ?? 1,
  },
  delay: {
    type: Number as PropType<LottieProps["delay"]>,
    default: (defaults as Partial<LottieProps>).delay ?? 0,
  },
  direction: {
    type: String as PropType<LottieProps["direction"]>,
    default: (defaults as Partial<LottieProps>).direction ?? "forward",
  },
  pauseOnHover: {
    type: Boolean as PropType<LottieProps["pauseOnHover"]>,
    default: (defaults as Partial<LottieProps>).pauseOnHover ?? false,
  },
  playOnHover: {
    type: Boolean as PropType<LottieProps["playOnHover"]>,
    default: (defaults as Partial<LottieProps>).playOnHover ?? false,
  },
  backgroundColor: {
    type: String as PropType<LottieProps["backgroundColor"]>,
    default:
      (defaults as Partial<LottieProps>).backgroundColor ?? "transparent",
  },
  pauseAnimation: {
    type: Boolean as PropType<LottieProps["pauseAnimation"]>,
    default: (defaults as Partial<LottieProps>).pauseAnimation ?? false,
  },
  noMargin: {
    type: Boolean as PropType<LottieProps["noMargin"]>,
    default: (defaults as Partial<LottieProps>).noMargin ?? false,
  },
  scale: {
    type: Number as PropType<LottieProps["scale"]>,
    default: (defaults as Partial<LottieProps>).scale ?? 1,
  },
  renderer: {
    type: String as PropType<LottieProps["renderer"]>,
    default: (defaults as Partial<LottieProps>).renderer ?? "svg",
  },
  rendererSettings: {
    type: Object as PropType<LottieProps["rendererSettings"]>,
    // a copy, so one instance can never mutate the shared module default
    default: () => ({
      ...((defaults as Partial<LottieProps>).rendererSettings ?? {}),
    }),
  },
  assetsPath: {
    type: String as PropType<LottieProps["assetsPath"]>,
    default: (defaults as Partial<LottieProps>).assetsPath ?? "",
  },
});

const emits = defineEmits([
  "onComplete",
  "onLoopComplete",
  "onEnterFrame",
  "onSegmentStart",
  "onAnimationLoaded",
]);

const isEqual = (a: any, b: any) => {
  return JSON.stringify(a) === JSON.stringify(b);
};

const cloneDeep = (a: any) => {
  return JSON.parse(JSON.stringify(a));
};

const lottieAnimationContainer = ref<HTMLDivElement>();

let animationData: any;
let lottieAnimation: AnimationItem | null = null;
let lottieDirection: AnimationDirection = 1;
// true once a non-looping animation has played to its end
let animationCompleted = false;
let delayTimer: ReturnType<typeof setTimeout> | null = null;
// incremented on every source change, so a slow `link` response that arrives
// after a newer source was requested is ignored
let loadId = 0;

const clearDelayTimer = () => {
  if (delayTimer) {
    clearTimeout(delayTimer);
    delayTimer = null;
  }
};

const isVite = (import.meta as any).env !== undefined;

const allAnimations = animations as Record<string, { default: any }>;

// Resolves the animation data for the current source (name, data or link) and
// loads it.
const loadSource = async () => {
  const currentLoadId = ++loadId;
  try {
    // ensure that `lottieAnimationContainer` is mounted
    if (!lottieAnimationContainer.value) return;
    if (!isVite) {
      console.error(
        "[Nuxt Lottie] You must use Vite to load animations by name",
      );
      return;
    }

    if (props.name) {
      const selectedAnimation =
        allAnimations[`${folderPath}/${props.name}.json`]?.default;

      if (selectedAnimation) {
        animationData = selectedAnimation;
      } else {
        // Check if autoFolderCreation is disabled and provide helpful error message
        if (!autoFolderCreation) {
          console.error(
            `[Nuxt Lottie] Lottie file not found: ${folderPath}/${props.name}.json`,
          );
          console.warn(
            `[Nuxt Lottie] Auto folder creation is disabled.
Please ensure the folder exists at: ${folderPath}`,
          );
          console.warn(
            `[Nuxt Lottie] Tip: You can enable auto folder creation by setting 'autoFolderCreation: true' in your nuxt.config.ts`,
          );
        } else {
          console.error(
            `[Nuxt Lottie] Lottie file not found: ${folderPath}/${props.name}.json. 
Please ensure the file exists in the correct location.`,
          );
        }
        return;
      }
    } else if (isEqual(props.data, {}) === false) {
      // clone the animationData to prevent it from being mutated
      animationData = cloneDeep(props.data);
    } else if (props.link != "") {
      // fetch the animation data from the url
      try {
        const response = await fetch(props.link);

        // an error page (for example a JSON 404 body from Nitro) is not an animation
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const responseJSON = await response.json();

        // a newer source was requested (or the component unmounted) meanwhile
        if (currentLoadId !== loadId) return;

        animationData = responseJSON;
      } catch (error) {
        if (currentLoadId !== loadId) return;
        console.error(
          `[Nuxt Lottie] Failed to fetch lottie animation from URL: ${props.link}`,
          error,
        );
        return;
      }
    } else {
      console.error(
        "[Nuxt Lottie] You must provide either name, data or link prop",
      );
      return;
    }

    loadLottie();
  } catch (error) {
    console.error("[Nuxt Lottie] Failed to load the animation:", error);
  }
};

// Source changes and loading-option changes made in the same tick (for example
// `name` and `loop` together) are coalesced into a single load.
let loadScheduled = false;
let sourceChanged = false;
const scheduleLoad = (fromSource: boolean) => {
  if (fromSource) sourceChanged = true;
  if (loadScheduled) return;
  loadScheduled = true;
  Promise.resolve().then(() => {
    loadScheduled = false;
    if (sourceChanged) {
      sourceChanged = false;
      loadSource();
      return;
    }
    try {
      loadLottie();
    } catch (error) {
      console.error("[Nuxt Lottie] Failed to load the animation:", error);
    }
  });
};

// Load the animation once it is mounted and whenever its source (name, data or
// link) changes. Playback props such as pauseAnimation, speed and direction are
// applied to the running animation by the watchers further down instead of
// re-creating it from frame 0.
watch(
  () => [lottieAnimationContainer.value, props.name, props.data, props.link],
  () => scheduleLoad(true),
  // deep: a reactive `data` object that is mutated in place still reloads
  { deep: true },
);

const loadLottie = () => {
  // check if the lottieAnimationContainer has been created
  if (!lottieAnimationContainer.value) return;

  // check if the animationData has been loaded
  if (!animationData) return;

  // destroy the animation if it already exists, together with its pending delay timer
  clearDelayTimer();
  lottieAnimation?.destroy();

  // reset the lottieAnimation variable
  lottieAnimation = null;

  // set the autoplay and loop variables
  let autoplay = props.autoplay;
  let loop = props.loop;

  if (props.playOnHover) {
    autoplay = false;
  }

  // drop the loop by one
  // this is because lottie-web will loop one extra time
  if (typeof loop === "number") {
    if (loop > 0) {
      loop = loop - 1;
    }
  }

  // if the delay is greater than 0, we need to set autoplay to false
  if (props.delay > 0) {
    autoplay = false;
  }

  const lottieAnimationConfig: any = {
    container: lottieAnimationContainer.value,
    renderer: props.renderer,
    loop: loop,
    autoplay: autoplay,
    animationData: animationData,
    assetsPath: props.assetsPath,
  };

  // check if the custom rendererSettings is provided
  if (isEqual(props.rendererSettings, {}) === false) {
    lottieAnimationConfig.rendererSettings = props.rendererSettings;
  }

  /**
   * If the scale is not 1, we need to set `viewBoxOnly` to true
   * This will remove the translate3d transform from the svg and
   * will allow us to scale the svg using css transform scale
   */
  if (props.scale !== 1) {
    lottieAnimationConfig.rendererSettings = {
      ...lottieAnimationConfig.rendererSettings,
      viewBoxOnly: true,
    };
  }

  // actually load the animation
  lottieAnimation = Lottie.loadAnimation(lottieAnimationConfig);
  animationCompleted = false;

  if (!lottieAnimation) return;

  const animation = lottieAnimation;
  delayTimer = setTimeout(() => {
    delayTimer = null;
    // the animation was replaced or destroyed while waiting
    if (animation !== lottieAnimation) return;

    // Respect pauseAnimation / playOnHover first
    if (props.pauseAnimation || props.playOnHover) {
      animation.pause();
    } else if (props.autoplay) {
      animation.play();
    } else {
      animation.pause();
    }

    /**
     * Emit an `onAnimationLoaded` event when the animation is loaded
     * This should help with times where you want to run functions on the ref of the element
     */
    emits("onAnimationLoaded");
  }, props.delay);

  // set the speed and direction
  lottieAnimation.setSpeed(props.speed);

  if (props.direction === "reverse") {
    lottieAnimation.setDirection(-1);
  }
  if (props.direction === "normal") {
    lottieAnimation.setDirection(1);
  }

  // pause the animation if pauseAnimation or playOnHover is true
  if (props.pauseAnimation) {
    lottieAnimation.pause();
  } else {
    if (props.playOnHover) {
      lottieAnimation.pause();
    }
  }

  // set the emit events
  lottieAnimation.addEventListener("loopComplete", () => {
    if (props.direction === "alternate") {
      lottieAnimation?.stop();
      lottieDirection = lottieDirection === -1 ? 1 : -1; //invert direction
      lottieAnimation?.setDirection(lottieDirection);
      lottieAnimation?.play();
    }
    emits("onLoopComplete");
  });

  lottieAnimation.addEventListener("complete", () => {
    animationCompleted = true;
    emits("onComplete");
  });

  lottieAnimation.addEventListener("enterFrame", () => {
    emits("onEnterFrame");
  });

  lottieAnimation.addEventListener("segmentStart", () => {
    emits("onSegmentStart");
  });
};

// generate the css variables for width, height and background color
const getCurrentStyle: any = computed(() => {
  let width = props.width;
  let height = props.height;

  // set to px values if a number is passed
  if (typeof props.width === "number") {
    width = `${props.width}px`;
  }

  if (typeof props.height === "number") {
    height = `${props.height}px`;
  }

  const cssVariables = {
    "--lottie-animation-container-width": width,
    "--lottie-animation-container-height": height,
    "--lottie-animation-container-background-color": props.backgroundColor,
    "--lottie-animation-margin": props.noMargin ? "0" : "0 auto",
    "--lottie-animation-scale": props.scale != 1 ? props.scale : "",
  };

  return cssVariables;
});

// function to check if the container is being hovered
const hoverStarted = () => {
  if (lottieAnimation && props.pauseOnHover) {
    lottieAnimation.pause();
  }

  if (lottieAnimation && props.playOnHover) {
    lottieAnimation.play();
  }
};

// function to check if the container is no longer being hovered
const hoverEnded = () => {
  if (lottieAnimation && props.pauseOnHover) {
    lottieAnimation.play();
  }
  if (lottieAnimation && props.playOnHover) {
    lottieAnimation.pause();
  }
};

// Bound as one object (full props patch) instead of a static class and static
// listeners: Nuxt 3.0's client-only wrapper mounts a placeholder <div> first and
// then only patches the dynamic parts of the root, which dropped the container
// class (and with it width, height and background) and the hover listeners.
const containerBindings = computed(() => ({
  class: "lottie-animation-container",
  style: getCurrentStyle.value,
  onMouseenter: hoverStarted,
  onMouseleave: hoverEnded,
}));

// watch for changes in props.pauseAnimation
watch(
  () => props.pauseAnimation,
  () => {
    // error if pauseAnimation is true and pauseOnHover is also true or playOnHover is also true
    if ((props.pauseOnHover || props.playOnHover) && props.pauseAnimation) {
      console.error(
        "If you are using pauseAnimation prop for Vue3-Lottie, please remove the props pauseOnHover and playOnHover",
      );
      return;
    }

    // control the animation play state
    if (lottieAnimation) {
      if (props.pauseAnimation) {
        lottieAnimation.pause();
      } else if (animationCompleted) {
        // a finished non-looping animation starts over instead of staying on
        // its last frame
        animationCompleted = false;
        lottieAnimation.goToAndPlay(
          lottieAnimation.playDirection < 0 ? lottieAnimation.totalFrames - 1 : 0,
          true,
        );
      } else {
        lottieAnimation.play();
      }
    }
  },
);

// options that can only be applied by loading the animation again
watch(
  () =>
    JSON.stringify([
      props.renderer,
      props.rendererSettings,
      props.assetsPath,
      props.loop,
      props.autoplay,
      props.delay,
      props.scale !== 1,
    ]),
  () => scheduleLoad(false),
);

watch(
  () => props.speed,
  (speed) => {
    lottieAnimation?.setSpeed(speed);
  },
);

watch(
  () => props.direction,
  (direction) => {
    if (!lottieAnimation) return;
    if (direction === "reverse") {
      lottieAnimation.setDirection(-1);
    } else if (direction === "forward" || direction === "normal") {
      lottieAnimation.setDirection(1);
    } else {
      return;
    }
    // a finished non-looping animation plays back in the new direction, which
    // is what toggles such as a menu icon rely on
    if (animationCompleted && !props.pauseAnimation && !props.playOnHover) {
      animationCompleted = false;
      lottieAnimation.play();
    }
  },
);

watch(
  () => props.playOnHover,
  (playOnHover) => {
    if (!lottieAnimation || props.pauseAnimation) return;
    if (playOnHover) {
      lottieAnimation.pause();
    } else if (props.autoplay) {
      lottieAnimation.play();
    }
  },
);

// Vue runs unmount hooks as soon as a leave transition starts, while the element
// is still on screen. Destroying right away would empty the container in the
// middle of a page or <Transition> fade, so wait until it has left the DOM.
const destroyWhenDetached = (
  animation: AnimationItem,
  element: HTMLElement | undefined,
  startedAt: number,
) => {
  if (!element || !element.isConnected || Date.now() - startedAt > 10000) {
    animation.destroy();
    return;
  }
  requestAnimationFrame(() =>
    destroyWhenDetached(animation, element, startedAt),
  );
};

// lottie-web keeps every loaded animation in its global render loop until it is
// destroyed, so tear it down (and any pending delay) when the component goes away
onBeforeUnmount(() => {
  loadId++;
  clearDelayTimer();
  const animation = lottieAnimation;
  lottieAnimation = null;
  if (animation) {
    destroyWhenDetached(animation, lottieAnimationContainer.value, Date.now());
  }
});

// method to play the animation
const play = () => {
  if (lottieAnimation) {
    lottieAnimation.play();
  }
};

// method to pause the animation
const pause = () => {
  if (lottieAnimation) {
    lottieAnimation.pause();
  }
};

// method to stop the animation. It will reset the animation to the first frame
const stop = () => {
  if (lottieAnimation) {
    lottieAnimation.stop();
  }
};

const destroy = () => {
  if (lottieAnimation) {
    lottieAnimation.destroy();
  }
};

const setSpeed = (speed: number = 1) => {
  // speed: 1 is normal speed.

  if (speed <= 0) {
    throw new Error("Speed must be greater than 0");
  }

  if (lottieAnimation) {
    lottieAnimation.setSpeed(speed);
  }
};

const setDirection = (direction: "forward" | "reverse") => {
  if (lottieAnimation) {
    if (direction === "forward") {
      lottieAnimation.setDirection(1);
    } else if (direction === "reverse") {
      lottieAnimation.setDirection(-1);
    }
  }
};

const goToAndStop = (frame: number, isFrame: boolean = true) => {
  //value: numeric value.
  //isFrame: defines if first argument is a time based value or a frame based (default true).

  if (lottieAnimation) {
    lottieAnimation.goToAndStop(frame, isFrame);
  }
};

const goToAndPlay = (frame: number, isFrame: boolean = true) => {
  //value: numeric value
  //isFrame: defines if first argument is a time based value or a frame based (default true).

  if (lottieAnimation) {
    lottieAnimation.goToAndPlay(frame, isFrame);
  }
};

const playSegments = (
  segments: AnimationSegment | AnimationSegment[],
  forceFlag: boolean = false,
) => {
  //segments: array. Can contain 2 numeric values that will be used as first and last frame of the animation. Or can contain a sequence of arrays each with 2 numeric values.
  //forceFlag: boolean. If set to false, it will wait until the current segment is complete. If true, it will update values immediately.

  if (lottieAnimation) {
    lottieAnimation.playSegments(segments, forceFlag);
  }
};

const setSubFrame = (useSubFrame: boolean = true) => {
  // useSubFrames: If false, it will respect the original AE fps. If true, it will update on every requestAnimationFrame with intermediate values. Default is true.
  if (lottieAnimation) {
    lottieAnimation.setSubframe(useSubFrame);
  }
};

const getDuration = (inFrames: boolean = true) => {
  if (lottieAnimation) {
    return lottieAnimation.getDuration(inFrames);
  }
};

const updateDocumentData = (documentData: any, index: number = 0) => {
  if (lottieAnimation) {
    lottieAnimation.renderer.elements[index].updateDocumentData(documentData);
  }
};

defineExpose({
  lottieAnimationContainer,
  hoverEnded,
  hoverStarted,
  getCurrentStyle,
  play,
  pause,
  stop,
  destroy,
  setSpeed,
  setDirection,
  goToAndStop,
  goToAndPlay,
  playSegments,
  setSubFrame,
  getDuration,
  updateDocumentData,
});
</script>

<style>
.lottie-animation-container {
  width: var(--lottie-animation-container-width);
  height: var(--lottie-animation-container-height);
  background-color: var(--lottie-animation-container-background-color);
  overflow: hidden;
  margin: var(--lottie-animation-margin);
}

.lottie-animation-container svg {
  transform: scale(var(--lottie-animation-scale));
}
</style>
