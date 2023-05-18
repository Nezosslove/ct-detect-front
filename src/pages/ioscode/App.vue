<template>
    <div class="ioscode-box">
      <router-view/>
    </div>
</template>
<script>
export default {
  name: 'Home'
};
</script>
<style lang="scss">
  * {
    margin: 0;
    padding: 0;
  }
  html, body {
    width: 100%;
    height: 100%;
    min-width: 100% !important;
    max-width: 100% !important;
    overflow: hidden;
}
.ioscode-box {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
