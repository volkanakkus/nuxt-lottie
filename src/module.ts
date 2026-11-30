import fsp from "fs/promises";
import {
  defineNuxtModule,
  addComponent,
  createResolver,
  useLogger,
  addTemplate,
  addTypeTemplate,
} from "@nuxt/kit";
import { join, posix, relative } from "path";

export interface LottieDefaults {
  loop?: boolean | number;
  autoplay?: boolean;
  width?: number | string;
  height?: number | string;
  speed?: number;
  delay?: number;
  direction?: string;
  pauseOnHover?: boolean;
  playOnHover?: boolean;
  backgroundColor?: string;
  pauseAnimation?: boolean;
  noMargin?: boolean;
  scale?: number;
  renderer?: string;
  rendererSettings?: Record<string, any>;
  assetsPath?: string;
}

export interface ModuleOptions {
  componentName?: string;
  lottieFolder?: string;
  autoFolderCreation?: boolean;
  enableLogs?: boolean;
  defaults?: LottieDefaults;
}

export type * from "./runtime/types";

/**
 * `lottieFolder` is relative to srcDir, and Vite only accepts globs that start
 * with "/" (the project root), so "assets/lottie", "./assets/lottie",
 * "~/assets/lottie" and "@/assets/lottie/" all become "/assets/lottie".
 */
function normalizeLottieFolder(folder: string): string {
  let normalized = folder.trim().replace(/\\/g, "/");
  normalized = normalized.replace(/^[~@]\//, "/").replace(/^\.\//, "/");
  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }
  return normalized.replace(/\/+$/, "");
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: "nuxt-lottie",
    configKey: "lottie",
    compatibility: {
      nuxt: ">=3.0.0",
    },
  },
  defaults: {
    componentName: "Lottie",
    lottieFolder: "/assets/lottie",
    autoFolderCreation: true,
    enableLogs: true,
  },
  async setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url);

    addComponent({
      name: `${options.componentName}`,
      global: true,
      filePath: resolve("./runtime/Lottie.vue"),
      mode: "client",
    });

    // Server-side counterpart of the client-only component above. `_raw` is the
    // flag Nuxt itself sets on its ServerPlaceholder: without it Nuxt treats a
    // `mode: "server"` component reached through `#components` (global
    // registration, `<component :is="'Lottie'">`, MDC / @nuxt/content) as a
    // server-component island and fetches `/__nuxt_island/*`, which breaks
    // `nuxi generate`.
    addComponent({
      name: `${options.componentName}`,
      global: true,
      filePath: resolve("./runtime/LottieFallback.vue"),
      mode: "server",
      _raw: true,
    });

    const logger = useLogger("nuxt-lottie");

    const isSSR = nuxt.options.ssr !== false;
    const shouldCreateFolder = options.autoFolderCreation;
    const enableLogs = options.enableLogs;

    if (enableLogs) {
      if (!shouldCreateFolder) {
        logger.info("Lottie: Auto folder detection & creation is disabled.");
      } else if (!isSSR) {
        logger.info(
          "Lottie: Client-only mode detected. Skipping automatic detection & creation."
        );
      }
    }

    const lottieFolder = normalizeLottieFolder(`${options.lottieFolder}`);

    const lottiePath = join(nuxt.options.srcDir, lottieFolder);

    // Only attempt folder creation if autoFolderCreation is enabled and we're in SSR mode
    if (shouldCreateFolder && isSSR) {
      try {
        const stat = await fsp.stat(lottiePath);
        if (stat.isDirectory()) {
          if (enableLogs) {
            logger.ready(
              `You have a Lottie folder which is nice: ${lottiePath}`
            );
          }
        }
      } catch (err) {
        // A failed folder creation must not stop the module: the templates
        // below are still needed for the data and link props to work.
        let folderCreated = false;
        try {
          await fsp.mkdir(lottiePath, { recursive: true });
          folderCreated = true;
          logger.ready(`Lottie folder created: ${lottiePath}`);
        } catch (mkdirError) {
          logger.error(
            `Failed to create folder at ${lottiePath}: ${mkdirError}`
          );
          logger.info(
            "You can disable auto folder creation by setting 'autoFolderCreation: false' in your module options."
          );
        }

        if (folderCreated) {
          try {
            const readmePath = join(lottiePath, "README.md");
            await fsp.writeFile(
              readmePath,
              "This directory is generated for Lottie files"
            );
          } catch (writeError) {
            if (enableLogs) {
              logger.error(
                `Failed to write README.md at ${lottiePath}: ${writeError}`
              );
            }
          }
        }
      }
    }

    // Vite resolves "/" globs from srcDir (its root). Webpack and rspack resolve
    // them from rootDir, which differs from srcDir with the Nuxt 4 app/ layout,
    // so the folder is prefixed with srcDir's path for those builders.
    const resolvesGlobFromRootDir = /webpack|rspack/.test(
      String(nuxt.options.builder)
    );
    const globFolder = resolvesGlobFromRootDir
      ? posix.join(
          "/",
          relative(nuxt.options.rootDir, nuxt.options.srcDir).replace(/\\/g, "/"),
          lottieFolder
        )
      : lottieFolder;

    // A folder path that runs into a file cannot hold animations, and the glob
    // plugin of older Vite versions fails the build on it (ENOTDIR), so the
    // glob is left out in that case. A missing folder is still globbed.
    let lottiePathIsBlocked = false;
    try {
      lottiePathIsBlocked = !(await fsp.stat(lottiePath)).isDirectory();
    } catch (statError: any) {
      lottiePathIsBlocked = statError?.code === "ENOTDIR";
    }
    if (lottiePathIsBlocked) {
      logger.warn(
        `The Lottie folder ${lottiePath} is not a directory, so the name prop cannot load animations.`
      );
    }
    const animationsSource = lottiePathIsBlocked
      ? "{}"
      : `import.meta.glob(${JSON.stringify(`${globFolder}/**/*.json`)}, { eager: true })`;

    addTemplate({
      write: true,
      filename: "lottie-animations.ts",
      getContents: () => `
        export const animations = ${animationsSource};
        export const folderPath = ${JSON.stringify(globFolder)};
        export const autoFolderCreation = ${shouldCreateFolder};
        export const defaults = ${JSON.stringify(options.defaults ?? {})};
      `,
    });

    addTypeTemplate({
      filename: "types/lottie-web.d.ts",
      src: resolve("../types/lottie-web.d.ts"),
    });

    addTypeTemplate({
      filename: "types/lottie-animations.d.ts",
      src: resolve("../types/lottie-animations.d.ts"),
    });
  },
});
