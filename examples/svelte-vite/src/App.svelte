<script lang="ts">
  import { zoozaWidget } from '@zooza/widgets-svelte';
</script>

<main style="font-family: system-ui, sans-serif; max-width: 960px; margin: 0 auto; padding: 24px">
  <h1>Zooza widgets — Svelte</h1>

  <div
    use:zoozaWidget={{
      type: 'checkout',
      onLoad: () => console.log('widget loaded'),
      onError: (e) => console.error('widget failed:', e),
    }}
  ></div>
</main>
