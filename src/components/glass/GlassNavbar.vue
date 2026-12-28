<script setup lang="ts">
import {
	GlassButton,
	GlassCard,
	GlassLens,
	type GlassOptics,
	GlassPopover,
	GlassSearch,
	GlassSlider,
	GlassTabs,
} from "@thegw/liquidglass-vue";
import { computed, onMounted, onUnmounted, ref } from "vue";
import I18nKey from "../../i18n/i18nKey";
import { i18n } from "../../i18n/translation";
import {
	applyThemeToDocument,
	getHue,
	getStoredTheme,
	setHue,
	setTheme,
} from "../../utils/setting-utils";
import { pathsEqual } from "../../utils/url-utils";

const props = defineProps<{
	title: string;
	home: string;
	pathname: string;
	links: { name: string; url: string; external?: boolean }[];
	fixedColor: boolean;
	initialHue: number;
}>();
const currentPath = ref(props.pathname);
const activeLink = computed(
	() =>
		props.links.find(
			(link) => !link.external && pathsEqual(currentPath.value, link.url),
		)?.url ?? null,
);
const railOptics: GlassOptics = {
	bendMode: "bezel",
	bendDepth: 0.33,
	refraction: 1.2,
	dispersion: 0.08,
	frostEdge: 0.52,
	saturation: 1.16,
	light: 0.4,
	inner: 0.14,
	rimShine: 0.54,
	cursorLight: true,
	dark: {
		tintColor: "#18283d",
		tint: 0.62,
		borderAlpha: 0.16,
		outlineAlpha: 0,
	},
};
const query = ref("");
const hue = ref(props.initialHue);
const theme = ref<string | null>("auto");
const menuOpen = ref(false);
const searchOpen = ref(false);
const settingsOpen = ref(false);
const searchError = ref("");
const modes = [
	{ value: "light", label: i18n(I18nKey.lightMode) },
	{ value: "dark", label: i18n(I18nKey.darkMode) },
	{ value: "auto", label: i18n(I18nKey.systemMode) },
];
async function searchPosts(value: string, signal: AbortSignal) {
	if (!value.trim()) return [];
	await new Promise<void>((resolve) => setTimeout(resolve, 180));
	if (signal.aborted) return [];
	searchError.value = "";
	if (!window.loadPagefind) {
		searchError.value = "本地开发模式没有搜索索引，请使用构建预览。";
		return [];
	}
	try {
		const pagefind = await window.loadPagefind();
		if (signal.aborted) return [];
		const result = await pagefind.search(value);
		if (signal.aborted) return [];
		const data = await Promise.all(
			result.results.slice(0, 8).map((item) => item.data()),
		);
		return data.map((item) => {
			const excerpt = document.createElement("div");
			excerpt.innerHTML = item.excerpt;
			const text = excerpt.textContent?.trim() || "";
			const title = item.meta.title;
			return {
				value: item.url,
				label: title,
				description: text.startsWith(title)
					? text.slice(title.length).trimStart()
					: text,
			};
		});
	} catch {
		if (!signal.aborted) searchError.value = "搜索加载失败，请稍后重试。";
		return [];
	}
}
const layers = [
	{ value: "posts", label: i18n(I18nKey.archive), search: searchPosts },
];
function selectResult(value: string) {
	window.location.assign(value);
}
function updateTheme(value: string | null) {
	if (value === "light" || value === "dark" || value === "auto") {
		theme.value = value;
		setTheme(value);
	}
}
function updateHue(value: number) {
	hue.value = value;
	setHue(value);
}
let media: MediaQueryList | undefined;
function syncSystemTheme() {
	if (theme.value === "auto") applyThemeToDocument("auto");
}
function closePanels() {
	menuOpen.value = false;
	searchOpen.value = false;
	settingsOpen.value = false;
}
function syncRoute() {
	currentPath.value = window.location.pathname;
	closePanels();
}
onMounted(() => {
	syncRoute();
	theme.value = getStoredTheme();
	hue.value = getHue();
	media = window.matchMedia("(prefers-color-scheme: dark)");
	media.addEventListener("change", syncSystemTheme);
	document.addEventListener("swup:page:view", syncRoute);
});
onUnmounted(() => {
	media?.removeEventListener("change", syncSystemTheme);
	document.removeEventListener("swup:page:view", syncRoute);
});
</script>

<template>
	<nav class="glass-navbar" aria-label="主导航">
		<GlassCard
			class="glass-navbar__mobile-rail"
			surface="liquid"
			aria-hidden="true"
			:tint="0.44"
			:blur="12"
			:optics="railOptics"
			except="#top-row"
		/>
		<a :href="home" class="glass-navbar__brand" :aria-label="title">
			<svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" fill="none">
				<defs>
					<linearGradient id="sky-feather" x1="5" y1="9" x2="30" y2="28" gradientUnits="userSpaceOnUse">
						<stop stop-color="#fcffff" />
						<stop offset=".5" stop-color="#acf1ff" />
						<stop offset="1" stop-color="#8bb0ff" />
					</linearGradient>
				</defs>
				<path d="M4 25C8 12 15 5 32 4c-1 6-3 10-6 13l-7 1 4 2C18 24 13 25 8 25l11-11C11 19 8 23 5 30l-3-1Z" fill="url(#sky-feather)" />
				<path d="M12 29c6 .5 12-1 17-7" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>
			</svg>
			<span>{{ title }}</span>
		</a>

		<GlassCard
			class="glass-navbar__rail"
			surface="liquid"
			:adaptive="false"
			:tint="0.44"
			:blur="11"
			:optics="railOptics"
		>
			<GlassLens :value="activeLink" orientation="horizontal" surface="liquid" />
			<a
				v-for="link in links"
				:key="link.url"
				data-glass-option
				:href="link.url"
				:aria-current="activeLink === link.url ? 'page' : undefined"
				:target="link.external ? '_blank' : undefined"
				:rel="link.external ? 'noopener noreferrer' : undefined"
				class="glass-navbar__item"
			>
				<span v-if="activeLink === link.url" data-glass-highlight aria-hidden="true"></span>
				<span class="glass-navbar__text">{{ link.name }}
					<svg v-if="link.external" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9" /></svg>
				</span>
			</a>
		</GlassCard>

		<div class="glass-navbar__actions">
			<GlassPopover v-model="searchOpen" surface="hybrid" :label="i18n(I18nKey.search)" over="edge" align="end" tempo="quick">
				<template #trigger>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
						<circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
					</svg>
					<span class="sr-only">{{ i18n(I18nKey.search) }}</span>
				</template>
				<div class="glass-search-panel">
					<GlassSearch
						v-model="query"
						surface="liquid"
						:tint="0.54"
						:blur="12"
						:label="i18n(I18nKey.search)"
						placeholder="搜索文章…"
						:layers="layers"
						:layers-after="0"
						:limit="8"
						empty="没有找到相关文章"
						tempo="quick"
						@select="selectResult"
					/>
					<p v-if="searchError && query.trim()" class="glass-status" role="status">{{ searchError }}</p>
				</div>
			</GlassPopover>
			<GlassPopover v-model="settingsOpen" surface="hybrid" label="外观设置" over="edge" align="end" tempo="quick">
				<template #trigger>
					<svg class="glass-navbar__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.85" aria-hidden="true">
						<circle cx="12" cy="12" r="4.5" /><path d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6 6 6m12 12 1.4 1.4m0-14.8L18 6M6 18l-1.4 1.4"/>
					</svg>
					<svg class="glass-navbar__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true">
						<path d="M20.8 14.2A9.2 9.2 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/>
					</svg>
					<span class="sr-only">外观设置</span>
				</template>
				<div class="glass-settings">
					<p class="glass-settings__title">外观设置</p>
					<GlassTabs surface="hybrid" :model-value="theme" :options="modes" label="显示模式" @update:model-value="updateTheme" />
					<template v-if="!fixedColor">
						<GlassSlider :model-value="hue" :min="0" :max="360" :step="5" :label="i18n(I18nKey.themeColor)" :color="`oklch(0.7 0.14 ${hue})`" @update:model-value="updateHue" />
						<GlassButton surface="hybrid" size="sm" :pull="false" :disabled="hue === initialHue" @click="updateHue(initialHue)">恢复默认颜色</GlassButton>
					</template>
				</div>
			</GlassPopover>
			<div class="glass-navbar__mobile">
				<GlassPopover v-model="menuOpen" surface="hybrid" label="导航菜单" over="edge" align="end" :side-offset="12" tempo="quick">
					<template #trigger>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true">
							<path d="M4 8h16M4 16h16"/>
						</svg>
						<span class="sr-only">导航菜单</span>
					</template>
					<div class="glass-mobile-menu">
						<a v-for="link in links" :key="link.url" class="glass-row" :href="link.url"
							:aria-current="activeLink === link.url ? 'page' : undefined"
							:target="link.external ? '_blank' : undefined"
							:rel="link.external ? 'noopener noreferrer' : undefined"
							@click="closePanels">
							{{ link.name }}<span aria-hidden="true">{{ link.external ? '↗' : activeLink === link.url ? '✓' : '›' }}</span>
						</a>
					</div>
				</GlassPopover>
			</div>
		</div>
	</nav>
</template>

<style>
.glass-navbar {
	--nav-ink: var(--glass-ink);
	position: relative;
	isolation: isolate;
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
	align-items: center;
	gap: 1rem;
	min-height: 3.25rem;
	padding: 0 .4rem;
}
.enable-banner .glass-navbar { --nav-ink: #fff; }
.glass-navbar__brand,
.glass-navbar__actions {
	display: inline-flex;
	align-items: center;
	color: var(--nav-ink);
}
.glass-navbar__brand {
	gap: .55rem;
	justify-self: start;
	min-width: 0;
	max-width: 100%;
	border-radius: .9rem;
	font-weight: 700;
	font-size: 1.52rem;
	letter-spacing: -.04em;
}
.glass-navbar__brand svg { flex: none; transition: transform .48s var(--glass-spring); }
.glass-navbar__brand span { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.enable-banner .glass-navbar__brand,
.enable-banner .glass-navbar__actions [data-slot="popover-trigger"] svg { filter: drop-shadow(0 1px 4px rgb(14 40 73 / .36)); }

.glass-navbar .glass-navbar__rail {
	--glass-card-shadow: 0 6px 22px rgb(13 38 70 / .13), 0 1px 3px rgb(13 38 70 / .08);
	--nav-light: rgb(255 255 255 / .72);
	--nav-edge: rgb(255 255 255 / .4);
	--nav-selection: rgb(22 43 69 / .12);
	display: flex;
	position: relative;
	align-items: center;
	isolation: isolate;
	padding: 4px;
	border: 0;
	border-radius: 999px;
	color: #162438;
}
.dark .glass-navbar .glass-navbar__rail {
	--glass-tint: #18283d;
	--nav-light: rgb(235 248 255 / .21);
	--nav-edge: rgb(221 239 255 / .085);
	--nav-selection: rgb(225 240 255 / .18);
	color: #f5f8ff;
}
.glass-navbar__rail:not([data-glass-ready]) {
	background: rgb(240 248 255 / .48);
	-webkit-backdrop-filter: saturate(118%) blur(12px);
	backdrop-filter: saturate(118%) blur(12px);
}
.dark .glass-navbar__rail:not([data-glass-ready]) { background: rgb(24 40 61 / .67); }
.glass-navbar__rail::before {
	position: absolute;
	content: "";
	inset: 0;
	pointer-events: none;
	border-radius: inherit;
	box-shadow: inset 0 1px 1px var(--nav-light), inset 0 0 0 1px var(--nav-edge);
}
.glass-navbar__item {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	min-width: 4.8rem;
	white-space: nowrap;
	padding: 0 1.12rem;
	height: 2.55rem;
	border-radius: inherit;
	font-size: .98rem;
	font-weight: 500;
	-webkit-tap-highlight-color: transparent;
}
.glass-navbar__item [data-glass-highlight] {
	position: absolute;
	inset: 0;
	border-radius: inherit;
	background: var(--nav-selection);
}
.glass-navbar__rail[data-glass-moving] [data-glass-highlight] { opacity: 0; }
.glass-navbar__text {
	position: relative;
	display: inline-flex;
	gap: .28rem;
	align-items: center;
	transition: opacity .2s, transform .3s var(--glass-spring);
}
.glass-navbar__item:not([aria-current]) .glass-navbar__text { opacity: .82; }
.glass-navbar__actions { justify-self: end; gap: .38rem; }
.glass-navbar__mobile, .glass-navbar__mobile-rail { display: none; }
.glass-navbar__actions button[data-slot="popover-trigger"] {
	width: 44px;
	height: 44px;
	padding: 0;
	border: 0;
	background: transparent;
	color: var(--nav-ink);
}
.glass-navbar__actions [data-slot="popover-trigger"] > canvas {
	opacity: 0;
	transition: opacity .23s;
}
.glass-navbar__actions [data-slot="popover-trigger"]:is(:focus-visible, [aria-expanded=true], [data-glass-morphing]) > canvas {
	opacity: 1;
}
.glass-navbar__actions [data-slot="popover-trigger"][aria-expanded=true] > canvas {
	transition: none;
}
.glass-navbar__actions [data-slot="popover-trigger"]:not([data-glass-morphing])[aria-expanded=true] { color: var(--glass-ink); }
.glass-navbar__actions [data-slot="popover-trigger"] svg {
	width: 22px;
	height: 22px;
	transition: transform .38s var(--glass-spring);
}
.glass-navbar__moon, .dark .glass-navbar__sun { display: none; }
.dark .glass-navbar__moon { display: block; }
.glass-settings, .glass-mobile-menu { display: flex; flex-direction: column; gap: 1rem; }
.glass-mobile-menu { gap: .2rem; }
.glass-settings__title { font-weight: 700; font-size: 1.1rem; }
.glass-settings [role=radiogroup] button { flex: 1; padding-inline: .3rem; }
.glass-settings > button { width: 100%; }
.glass-settings > button:disabled { opacity: .58; }
.glass-status { margin-top: .75rem; font-size: .88rem; opacity: .8; }
.glass-search-panel { min-width: 0; }
.glass-search-panel > div { width: 100%; max-width: 100%; }
[data-glass-popup]:has(.glass-search-panel) {
	width: min(26rem, calc(100vw - 2rem));
	padding: 0;
	border-radius: 24px;
}
[data-glass-popup]:has(.glass-mobile-menu) { width: min(17rem, calc(100vw - 2rem)); padding: .6rem; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
	.glass-navbar__brand:hover svg { transform: translate(1px, -2px) rotate(-9deg); }
	.glass-navbar__item:not([aria-current]):hover { background-color: color-mix(in srgb, currentColor 7%, transparent); }
	.glass-navbar__item:hover .glass-navbar__text { opacity: 1; transform: translateY(-1px); }
	.glass-navbar__actions [data-slot="popover-trigger"]:hover:not([aria-expanded=true]) > canvas { opacity: .28; }
	.glass-navbar__actions [data-slot="popover-trigger"]:hover svg { transform: scale(1.1); }
	.glass-navbar__actions [data-slot="popover-trigger"]:hover .glass-navbar__sun { transform: rotate(32deg); }
}
@media (prefers-reduced-motion: no-preference) {
	.glass-navbar__item:active .glass-navbar__text, .glass-navbar__actions [data-slot="popover-trigger"]:active svg { transform: scale(.92); }
	.glass-mobile-menu a { animation: nav-reveal .3s var(--glass-ease) backwards; }
	.glass-mobile-menu a:nth-child(2) { animation-delay: 35ms; }
	.glass-mobile-menu a:nth-child(3) { animation-delay: 70ms; }
	.glass-mobile-menu a:nth-child(n+4) { animation-delay: 105ms; }
}
@keyframes nav-reveal {
	from { opacity: 0; transform: translateY(-5px); }
}
@media (max-width: 767px) {
	.glass-navbar { display: flex; justify-content: space-between; gap: .4rem; padding-inline: 1rem .35rem; min-height: 54px; }
	.glass-navbar .glass-navbar__rail { display: none; }
	.glass-navbar .glass-navbar__mobile-rail {
		--glass-card-shadow: 0 5px 20px rgb(16 35 65 / .14);
		display: block;
		position: absolute;
		pointer-events: none;
		inset: 0;
		z-index: -1;
		border: none;
		border-radius: 999px;
	}
	.enable-banner .glass-navbar .glass-navbar__mobile-rail {
		--glass-tint: #182f4b;
		background: rgb(24 47 75 / .54);
		backdrop-filter: blur(12px);
	}
	.glass-navbar__mobile { display: flex; }
	.glass-navbar__actions { gap: 0; flex-shrink: 0; }
	.glass-navbar__brand svg { width: 29px; height: 29px; }
	.glass-navbar__brand { font-size: 1.4rem; gap: .3rem; }
}
</style>
