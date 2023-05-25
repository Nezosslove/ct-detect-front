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
              <el-input v-model="formData.downloadLink" maxlength="100" :disabled="disabled"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="兑换码：" prop="">
              <ProxyButton v-if="!disabled" :code="$ActionTypes.IMPORT" :show-icon="false" @click="handleActions" />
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

    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <section class="t-layout">
        <div class="t-layout--auto">
          <!-- 导入 -->
          <div v-if="currentAction === $ActionTypes.IMPORT">
            <div v-if="importResult" style="font-size: 14px;">
              <div style="margin: 16px 0;">成功：{{ importResult.successNum }}条, 失败：{{ importResult.failNum }}条</div>
              <div style="line-height: 2;">导入失败的数据：</div>
              <table class="simple-table">
                <tr>
                  <td>第几列</td>
                  <td>第几行</td>
                  <td>数据值</td>
                  <td>失败原因</td>
                </tr>
                <tr v-for="(item, index) of importResult.importResultList" :key="index">
                  <td>{{ item.colNo }}</td>
                  <td>{{ item.lineNo }}</td>
                  <td>{{ item.data }}</td>
                  <td>{{ item.failReason }}</td>
                </tr>
              </table>
            </div>
            <div v-else>
              <div>
                <span style="color: red;">*</span>待导入的数据：
                <label style="color: #2849BB; cursor: pointer;">
                  上传
                  <input :value="fileValue" ref="file" type="file" hidden @change="handleFileChange" accept=".xls,.xlsx" />
                </label>
              </div>
              <div v-if="file" style="margin: 14px;">
                <div class="t-download-card">
                  <span>{{ file.name }}</span>
                  <span class="button-delete" @click="onFileDelete">删 除</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="t-layout--basis t-dialog-footer">
          <ProxyButton
            v-if="[$ActionTypes.IMPORT].includes(currentAction) && !importResult"
            type="primary"
            :disabled="isLoading"
            @click="componentFileImport"
          >保 存</ProxyButton>
        </div>
      </section>
    </ct-dialog>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
