<script setup lang="ts">
import { GlassCard, type GlassOptics } from "@thegw/liquidglass-vue";

withDefaults(defineProps<{ tint?: number; blur?: number }>(), {
	tint: 0.48,
	blur: 13,
});

// Keep the bend near the rim, away from the text above the banner.
const optics: GlassOptics = {
	bendMode: "bezel",
	bendDepth: 0.13,
	refraction: 0.84,
	dispersion: 0.045,
	saturation: 1.12,
	frostEdge: 0.72,
	light: 0,
	rimShine: 0,
	borderAlpha: 0,
	outlineAlpha: 0,
	dark: {
		tint: 0.67,
		tintColor: "#192534",
	},
};
</script>

<template>
	<div class="site-glass-surface">
		<GlassCard
			aria-hidden="true"
			class="site-glass-material"
			surface="liquid"
			:adaptive="false"
			:tint="tint"
			:blur="blur"
			:optics="optics"
			except="#main-grid"
		/>
		<slot />
	</div>
</template>

<style>
.site-glass-surface {
	position: relative;
	isolation: isolate;
	min-width: 0;
	overflow: clip;
	border-radius: var(--radius-large);
	color: var(--glass-ink);
	box-shadow: var(--glass-shadow);
}
.site-glass-surface > astro-slot { display: contents; }
.site-glass-surface > .site-glass-material {
	--glass-card-shadow: none;
	position: absolute;
	inset: 0;
	z-index: -1;
	border-radius: inherit;
	border: 0;
	pointer-events: none;
	overflow: clip;
}
.site-glass-material:not([data-glass-ready]) {
	background: rgb(255 255 255 / var(--glass-card-tint));
	-webkit-backdrop-filter: blur(var(--glass-card-blur)) saturate(112%);
	backdrop-filter: blur(var(--glass-card-blur)) saturate(112%);
}
.dark .site-glass-material:not([data-glass-ready]) {
	background: rgb(25 37 52 / 67%);
}
/* Bound the refracting area on long posts. Below the banner only the page tint remains. */
.glass-reading {
	background: linear-gradient(transparent 7rem, var(--glass-paper) 16rem);
	overflow-wrap: anywhere;
}
.glass-reading > .site-glass-material {
	max-height: 16rem;
	mask-image: linear-gradient(black 7rem, transparent);
}
</style>
