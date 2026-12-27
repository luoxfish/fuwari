import styles from "@thegw/liquidglass-vue/style.css?raw";
import type { APIRoute } from "astro";

// Serve the compiled Tailwind 4 stylesheet without recompiling it with Tailwind 3.
export const GET: APIRoute = () =>
	new Response(styles, {
		headers: { "Content-Type": "text/css; charset=utf-8" },
	});
