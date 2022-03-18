<template>
  <div id="detect">
    <router-view/>
  </div>
</template>
<script>
export default {
  name: 'basicLayout',
  created () {
    // All animations will take half the time to accomplish
    document.documentElement.style.setProperty('--animate-duration', '.3s');
  }
};
</script>
<style lang="scss">
</style>
