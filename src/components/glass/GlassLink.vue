<script setup lang="ts">
import { GlassButton } from "@thegw/liquidglass-vue";
import { mergeProps } from "vue";

defineOptions({ inheritAttrs: false });
withDefaults(
	defineProps<{
		href?: string;
		target?: string;
		rel?: string;
		disabled?: boolean;
		size?: "sm" | "md" | "lg" | "xl";
		action?: "top";
	}>(),
	{ size: "sm" },
);
function activate() {
	window.scrollTo({
		top: 0,
		behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
			? "instant"
			: "smooth",
	});
}
</script>
<template>
	<GlassButton v-if="href && !disabled" class="site-glass-link" :size="size" surface="hybrid" :pull="false" :swell="false">
		<template #render="{ props, children }"><a v-bind="mergeProps(props, $attrs)" :href="href" :target="target" :rel="rel" :type="undefined" role="link"><component :is="children" /></a></template>
		<slot />
	</GlassButton>
	<GlassButton v-else v-bind="$attrs" class="site-glass-link" :size="size" surface="hybrid" :disabled="disabled" :pull="false" @click="action === 'top' && activate()"><slot /></GlassButton>
</template>
<style>
.site-glass-link { min-width: 0; overflow-wrap: anywhere; }
.site-glass-link:focus-visible { outline: 2px solid var(--glass-accent); outline-offset: -2px; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
	a.site-glass-link { transition: transform .32s var(--glass-spring); }
	a.site-glass-link:hover { transform: translateY(-2px); }
	a.site-glass-link:active { transform: scale(.98); }
}
</style>
