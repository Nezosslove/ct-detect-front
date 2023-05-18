<template>
  <div>
    <el-form
      ref="mapForm"
      class="t-layout--auto px-16"
      :model="formData"
      :rules="rules"
      size="small"
    >
      <el-row type="flex">
        <el-col :span="12">
          <el-form-item label="地点：" prop="address">
            <el-input id="keyWord" v-model="formData.address" @input="handleLocalSearch" placeholder="请输入" maxlength="50" />
            <div id="suggestsDiv" class="suggests"></div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div id="mapContainer"></div>
  </div>
</template>
<script>
import controller from './controller';

export default {
  name: 'index',
  components: {
  },
  mixins: [controller]
};
</script>
<style lang="scss" scoped>
  #mapContainer{
    height: 500px;
    position: relative;
  }
  .suggests{
    width: 450px;
    display: none;
    position: absolute;
    font-size: 13px;
    border: 1px solid #999999;
    background-color: #ffffff;
    z-index: 2000;
    div{
      &:hover{
        background-color: #F1F6FD;
      }
    }
  }
</style>
