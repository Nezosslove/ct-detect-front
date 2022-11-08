<template>
  <div class="t-layout">
    <el-form
      ref="elForm"
      class="t-form-editable t-layout--auto"
      :model="formData"
      :rules="rules"
      label-width="100px"
      size="small"
    >
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="名称：" prop="name">
            <el-input class="form-input" maxlength="50" v-model="formData.name" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="编号：" prop="code">
            <el-input v-model="formData.code" maxlength="10" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="t-layout--basis t-dialog-footer">
      <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSave"></ProxyButton>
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
