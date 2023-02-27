<template>
  <div class="t-layout">
    <div class="t-layout--auto" style="overflow: auto;">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="160px"
        size="small"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="实验室名称：" prop="deptId">
              <ProxyTreeSelect
                v-model="formData.deptId"
                :data-source="deptAuthorityTree"
                :disabled="disabled"
                :filter="filterTreeNode"
                @change="onTreeNodeChange"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所在地：" prop="location">
              <el-input v-model="formData.location" :disabled="disabled" maxlength="20"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="持证人员数（人）：" prop="certifiedPersonNum">
              <el-input v-model="formData.certifiedPersonNum" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="占地面积（m²）：" prop="areaCovered">
              <el-input v-model="formData.areaCovered" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="授权参数数量：" prop="authorizationNum">
              <el-input v-model="formData.authorizationNum" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人：" prop="principal">
              <el-input v-model="formData.principal" :disabled="disabled" maxlength="20"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="联系方式：" prop="contact">
              <el-input v-model="formData.contact" :disabled="disabled" maxlength="20"></el-input>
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
