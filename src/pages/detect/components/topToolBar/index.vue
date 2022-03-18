<template>
  <div v-show="isShow" class="top-tool-bar-box">
    <div style="height: 32px;">
      <slot></slot>
    </div>
  </div>
</template>

<script>
/**
   *按钮栏组件
   *@author chenguang
   *@date 2020-09-06
   */
export default {
  name: 'index',
  data () {
    return {
      isShow: false
    };
  },
  created () {
    setTimeout(() => {
      this.isShow = true;
    }, 100);
  }
};
</script>

<style lang="scss" scoped>
  .top-tool-bar-box {
    padding: 0px 16px;
  }
</style>
