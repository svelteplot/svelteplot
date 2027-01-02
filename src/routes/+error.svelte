<script lang="ts">
    import { page } from '$app/state';
    import ErrorPage from '../theme/components/Error.svelte';
</script>

<ErrorPage error={page.error ?? undefined} />
