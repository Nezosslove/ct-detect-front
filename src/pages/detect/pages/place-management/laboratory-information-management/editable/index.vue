<template>
  <div class="t-layout">
    <div class="t-layout--auto" style="overflow: auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="160px"
        size="small"
      >
        <div class="form-header">
          <h4>基本信息</h4>
        </div>
        <el-row>
          <el-col :span="12">
            <el-form-item label="场所名称：" prop="deptId">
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
            <el-form-item label="场所类型：" prop="type">
              <el-select v-model="formData.type" :disabled="disabled">
                <el-option
                  v-for="type in typeList"
                  :label="type.displayName"
                  :value="type.displayValue"
                  :key="type.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="所在地：" prop="location">
              <el-input
                v-model="formData.location"
                :disabled="disabled"
                maxlength="50"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人：" prop="principal">
              <el-input
                v-model="formData.principal"
                :disabled="disabled"
                maxlength="50"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="联系方式：" prop="contact">
              <el-input
                v-model="formData.contact"
                :disabled="disabled"
                maxlength="50"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" />
        </el-row>
        <div v-if="formData.type" class="form-header">
          <h4>扩展信息</h4>
        </div>
        <template v-if="formData.type === '实验室'">
          <el-row>
            <el-col :span="12">
              <el-form-item
                label="持证人员数（人）："
                prop="certifiedPersonNum"
              >
                <el-input
                  v-model="formData.certifiedPersonNum"
                  :disabled="disabled"
                  maxlength="50"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="占地面积（m²）：" prop="areaCovered">
                <el-input
                  v-model="formData.areaCovered"
                  :disabled="disabled"
                  maxlength="50"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="授权参数数量：" prop="authorizationNum">
                <el-input
                  v-model="formData.authorizationNum"
                  :disabled="disabled"
                  maxlength="50"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </template>
        <template v-else-if="formData.type === '监测项目'">
          <el-row>
            <el-col :span="12">
              <el-form-item label="项目完成状态：" prop="projectCompleteStatus">
                <el-select
                  v-model="formData.projectCompleteStatus"
                  :disabled="disabled"
                >
                  <el-option
                    v-for="status in projectCompleteStatusList"
                    :label="status.displayName"
                    :value="status.displayValue"
                    :key="status.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton type="primary" :disabled="isLoading" @click="doSave"
        >保 存</ProxyButton
      >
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

<style scoped lang="scss">
.form-header {
  padding: 0 16px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: mix(#2849bb, #fff, 15%);
}
</style>
