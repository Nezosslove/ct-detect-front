<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton :code="$ActionTypes.EDIT" @click="handleActions"></ProxyButton>
    </div>
    <div class="t-layout--auto">
      <el-row :gutter="24">
        <el-col :span="12">
          <div class="form-item">
            <span class="form-item-label">公司名称：</span>
            <span class="form-item-value">{{ formData.companyName }}</span>
          </div>
        </el-col>
      </el-row>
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
.form-item {
  display: flex;
  font-size: 14px;
  color: #606266;
  line-height: 40px;

  .form-item-label {
    text-align: right;
    vertical-align: middle;
    padding: 0 12px 0 0;
    box-sizing: border-box;
  }
}
</style>
