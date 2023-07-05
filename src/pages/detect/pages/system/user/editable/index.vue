<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <!-- 重置密码 -->
        <template v-if="isResetPasswordAction">
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="密码：" prop="password">
                <el-input v-model="formData.password" show-password maxlength="20" placeholder="8-20位字符，需包括大写字母、小写字母、数字、符号"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </template>
        <template v-else>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="姓名：" prop="username">
                <el-input v-model="formData.username" maxlength="50" :disabled="disabled"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="账号：" prop="loginname">
                <el-input v-model="formData.loginname" maxlength="50" :disabled="disabled"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="员工号：" prop="employeeNumber">
                <el-input v-model="formData.employeeNumber" maxlength="50" :disabled="disabled"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机号：" prop="phone">
                <el-input v-model="formData.phone" maxlength="11" :disabled="disabled"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="账号状态：" prop="status">
                <el-select class="t-w-100" v-model="formData.status" :disabled="disabled" clearable>
                  <el-option
                    v-for="item in accountStatusList"
                    :key="item.displayValue"
                    :label="item.displayName"
                    :value="item.displayValue"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="isAddAction">
              <el-form-item label="密码：" prop="password">
                <el-input v-model="formData.password" show-password maxlength="20" :disabled="disabled" placeholder="8-20位字符，需包括大写字母、小写字母、数字、符号"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="所属机构：" prop="deptIds">
                <ProxyTreeSelect
                  v-model="formData.deptIds"
                  :data-source="deptList"
                  :disabled="disabled"
                  :checkStrictly="true"
                  :filter="filterTreeNode"
                  multiple
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属角色：" prop="roleIds">
                <el-select class="t-w-100" v-model="formData.roleIds" multiple :disabled="disabled">
                  <el-option
                    v-for="item in roleList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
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
