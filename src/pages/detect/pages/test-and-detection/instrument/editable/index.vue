<template>
  <div class="t-layout">
    <div class="t-layout--auto" style="overflow: auto;">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="设备名称：" prop="name">
              <el-input v-model="formData.name" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备编号：" prop="code">
              <el-input v-model="formData.code" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="管理部门：" prop="deptId">
              <ProxyTreeSelect
                v-model="formData.deptId"
                :data-source="deptList"
                :disabled="disabled"
                :filter="filterTreeNode"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12" />
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton type="primary" :disabled="isLoading" @click="doSave">保 存</ProxyButton>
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
