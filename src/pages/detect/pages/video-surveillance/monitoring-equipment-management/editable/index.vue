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
            <el-form-item label="实验室名称：" prop="deptId">
              <el-select v-model="formData.deptId" :disabled="disabled" clearable @change="onDeptChange">
                <el-option
                  v-for="item of deptList"
                  :key="item.displayValue"
                  :label="item.displayName"
                  :value="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称：" prop="name">
              <el-input v-model="formData.name" :disabled="disabled" maxlength="10"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="设备编码：" prop="code">
              <el-input v-model="formData.code" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备连接地址：" prop="location">
              <el-input v-model="formData.location" :disabled="disabled" maxlength="200"></el-input>
            </el-form-item>
          </el-col>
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
