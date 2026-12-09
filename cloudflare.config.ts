import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "vellum-canvas-preview",
		compatibilityDate: "2026-04-06",
		compatibilityFlags: [
			"nodejs_compat",
		],
		observability: {
			enabled: true,
		},
	},
});
