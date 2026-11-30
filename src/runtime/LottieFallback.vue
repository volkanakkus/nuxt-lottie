<!--
  Server-side counterpart of Lottie.vue. When no #fallback slot is given it
  renders an empty <div>, the same markup as Nuxt's ServerPlaceholder, so the
  client-only wrapper can hydrate it without a mismatch.
-->
<template>
  <slot name="fallback"><div></div></slot>
</template>
