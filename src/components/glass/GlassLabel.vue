<script setup lang="ts">
import { GlassBadge } from "@thegw/liquidglass-vue";

defineProps<{ text: string }>();
</script>
<template><GlassBadge :text="text" :tint="0.08" /></template>
