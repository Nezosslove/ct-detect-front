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
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="平台：" prop="platform">
              <el-input v-model="formData.platform" maxlength="50" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号：" prop="versionNum">
              <el-input v-model="formData.versionNum" maxlength="50" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="版本名称：" prop="versionName">
              <el-input v-model="formData.versionName" maxlength="50" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否强制更新：" prop="isForce">
              <el-switch
                v-model="formData.isForce"
                :disabled="disabled"
                active-value="1"
                inactive-value="0">
              </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="更新内容：" prop="updateContent">
              <el-input type="textarea" v-model="formData.updateContent" maxlength="100" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="下载链接：" prop="downloadLink">
              <el-input v-model="formData.downloadLink" maxlength="100" disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="安装包：" prop="sessionId">
              <ct-uploader
                ref="ctUploader"
                v-model="formData.sessionId"
                :disabled="disabled"
                :numberLimit="1"
                bucket="detectpublic"
                @item-upload-success="onUploadSuccess"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="权限用户" prop="scopeType">
              <el-radio-group v-model="formData.scopeType" :disabled="disabled">
                <el-radio label="1">全部人员</el-radio>
                <el-radio label="0">部分人员</el-radio>
              </el-radio-group>
              <div v-if="formData.scopeType === '0'">
                <el-radio-group v-model="treeType" @change="handleTypeChange" :disabled="disabled">
                  <el-radio label="role">角色</el-radio>
                  <el-radio label="user">人员</el-radio>
                </el-radio-group>
                <el-tree
                  ref="elTree"
                  node-key="id"
                  :data="treeData"
                  :props="defaultProps"
                  show-checkbox
                  default-expand-all
                ></el-tree>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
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
