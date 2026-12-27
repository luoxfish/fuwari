<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import I18nKey from "../../i18n/i18nKey";
import { i18n } from "../../i18n/translation";
import { getPostUrlBySlug, url } from "../../utils/url-utils";
import GlassSurface from "./GlassSurface.vue";

interface ArchivePost {
	slug: string;
	data: {
		title: string;
		tags: string[];
		category: string | null;
		published: Date;
	};
}
const props = defineProps<{ sortedPosts: ArchivePost[] }>();
const filters = ref({
	tags: [] as string[],
	categories: [] as string[],
	uncategorized: false,
});
function readFilters() {
	const params = new URLSearchParams(window.location.search);
	filters.value = {
		tags: params.getAll("tag"),
		categories: params.getAll("category"),
		uncategorized: params.has("uncategorized"),
	};
}
const groups = computed(() => {
	const { tags, categories, uncategorized } = filters.value;
	const filtered = props.sortedPosts.filter(
		({ data }) =>
			(!tags.length || data.tags.some((tag) => tags.includes(tag))) &&
			(!categories.length ||
				(data.category && categories.includes(data.category))) &&
			(!uncategorized || !data.category),
	);
	const years = new Map<number, ArchivePost[]>();
	for (const post of filtered) {
		const year = post.data.published.getUTCFullYear();
		if (!years.has(year)) years.set(year, []);
		years.get(year)?.push(post);
	}
	return [...years.entries()].sort(([a], [b]) => b - a);
});
const activeFilters = computed(() => [
	...filters.value.tags,
	...filters.value.categories,
	...(filters.value.uncategorized ? [i18n(I18nKey.uncategorized)] : []),
]);
function formatDate(date: Date) {
	return date.toISOString().slice(5, 10);
}
onMounted(() => {
	readFilters();
	window.addEventListener("popstate", readFilters);
	document.addEventListener("swup:page:view", readFilters);
});
onUnmounted(() => {
	window.removeEventListener("popstate", readFilters);
	document.removeEventListener("swup:page:view", readFilters);
});
</script>
<template>
    <GlassSurface class="glass-archive glass-reading onload-animation" :tint="0.58">
        <h1 class="glass-archive__title">{{ i18n(I18nKey.archive) }}</h1>
        <div v-if="activeFilters.length" class="glass-archive__filters">
            <span v-for="filter in activeFilters" :key="filter" class="glass-chip">{{ filter }}</span>
            <a class="glass-action text-sm" :href="url('/archive/')">查看全部</a>
        </div>
        <section v-for="[year, posts] in groups" :key="year" class="glass-archive__year">
            <h2><span>{{ year }}</span><span class="glass-archive__count">{{ posts.length }} {{ i18n(posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount) }}</span></h2>
            <a v-for="post in posts" :key="post.slug" :href="getPostUrlBySlug(post.slug)" class="glass-row glass-archive__post">
                <time :datetime="post.data.published.toISOString()">{{ formatDate(post.data.published) }}</time>
                <span class="glass-archive__post-title">{{ post.data.title }}</span>
                <span class="glass-archive__tags">{{ post.data.tags.map(tag => '#' + tag).join(' ') }}</span>
            </a>
        </section>
        <p v-if="!groups.length" role="status">没有符合条件的文章。</p>
    </GlassSurface>
</template>
<style>
.glass-archive { padding: 1.75rem; }
.glass-archive__title { font-size: 26px; font-weight: 700; margin-bottom: 20px; }
.glass-archive__filters { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 20px; }
.glass-archive__count { font-weight: 500; font-size: .86rem; color: var(--glass-muted); }
.glass-archive__year + .glass-archive__year { margin-top: 24px; }
.glass-archive__year h2 { display: flex; gap: 14px; align-items: center; font-size: 24px; font-weight: 700; margin-bottom: 12px; }
.glass-archive .glass-archive__post { min-height: 46px; padding: .6rem .8rem; gap: 1rem; }
.glass-archive__post time { white-space: nowrap; font-size: .85rem; font-variant-numeric: tabular-nums; color: var(--glass-muted); }
.glass-archive__post-title { min-width: 0; flex: 1; text-align: left; }
.glass-archive__tags { font-size: .8rem; color: var(--glass-muted); max-width: 28%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
    .glass-archive__post-title { transition: translate .32s var(--glass-spring); }
    .glass-archive__post:hover .glass-archive__post-title { translate: 3px 0; }
}
@media (max-width: 640px) { .glass-archive { padding: 22px 16px; } .glass-archive__tags { display: none; } }
</style>
