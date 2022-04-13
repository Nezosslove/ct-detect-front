<template>
  <div id="detect">
    <router-view/>
  </div>
</template>
<script>
export default {
  name: 'App',
  created () {
    // All animations will take half the time to accomplish
    document.documentElement.style.setProperty('--animate-duration', '.3s');
  }
};
</script>
<style lang="scss">
#detect, body, html {
  height: 100%;
}
</style>
