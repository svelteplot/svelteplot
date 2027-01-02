<script>
    import PageLayout from './PageLayout.svelte';

    // Sveltepress wraps every page in this component. A +page.svelte file can opt out of
    // the docs layout with `export const frontmatter = { layout: false }` in a module script.
    const { fm, children, heroImage } = $props();
</script>

{#if fm.layout === false}
    {@render children?.()}
{:else}
    <PageLayout {fm} {children} {heroImage} />
{/if}
