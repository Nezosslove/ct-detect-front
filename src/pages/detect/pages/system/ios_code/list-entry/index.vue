<template>
  <div class="w-full h-full flex flex-col justify-around items-center">
    <div class="app_title text-color">试验检测平台</div>
    <div class="flex flex-col justify-center items-center" style="width: 160px;">
      <div class="w-full px-8 mb-40 flex justify-center items-center app-border" @click="downloads('android')">
        <!-- <img src="../img/android.png" width="40" heigth="40"/> -->
        <svg-icon :size=40 fill="#606266" icon-class="android" ></svg-icon>
        <div class="ml-8 text-color">Android下载</div>
      </div>
      <div class="w-full px-8 flex justify-center items-center app-border" @click="downloads('ios')">
        <!-- <img src="../img/iphone.png" width="40" heigth="40"/> -->
        <svg-icon :size=40 fill="#606266" icon-class="ios"></svg-icon>
        <div class="ml-8 text-color">IPhone下载</div>
      </div>
    </div>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
<style lang="scss" scoped>
.app_title {
  font-size: 25px;
}
.text-color {
  color:#606266;
}
.app-border {
  height: 50px;
  border: 2px solid #606266;
  border-radius: 25px;
  cursor: pointer;
}
</style>
