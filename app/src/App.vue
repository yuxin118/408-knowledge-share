<template>
  <view />
</template>

<script>
import { useAppStore } from './stores/app';

export default {
  onLaunch() {
    try {
      useAppStore().hydrateFromStorage();
    } catch (err) {
      console.error('[App] hydrateFromStorage', err);
    }
  },
  onShow() {},
  onHide() {},
};
</script>
