<!--
  Server-side counterpart of Lottie.vue. With a #fallback slot it renders the
  slot content. Without one it renders a single empty <div> that receives the
  component's attributes (class, style, ...), the same markup Nuxt's
  ServerPlaceholder produces, so sizing is kept before hydration and the
  client-only wrapper hydrates it without a mismatch.
-->
<template>
  <slot v-if="$slots.fallback" name="fallback" />
  <div v-else />
</template>
