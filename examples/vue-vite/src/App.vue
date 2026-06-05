<script setup lang="ts">
import { ref } from 'vue';
import { ZoozaWidget, type ZoozaWidgetType } from '@zooza/widgets-vue';

const types: ZoozaWidgetType[] = ['registration', 'profile', 'calendar', 'video', 'checkout', 'map'];
const type = ref<ZoozaWidgetType>('calendar');
</script>

<template>
  <main style="font-family: system-ui, sans-serif; max-width: 960px; margin: 0 auto; padding: 24px">
    <h1>Zooza widgets — Vue 3</h1>

    <p>
      <label>
        Widget type:
        <select v-model="type">
          <option v-for="t in types" :key="t" :value="t">{{ t }}</option>
        </select>
      </label>
    </p>

    <ZoozaWidget
      :type="type"
      @load="() => console.log('widget loaded:', type)"
      @error="(e) => console.error('widget failed:', e)"
    />
  </main>
</template>
