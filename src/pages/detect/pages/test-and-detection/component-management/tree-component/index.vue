<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
      <ProxyButton :code="$ActionTypes.IMPORT" @click="handleActions" />
      <ProxyButton :code="$ActionTypes.EDIT" :disabled="disabled" @click="handleActions" />
      <ProxyButton :code="$ActionTypes.REMOVE" :disabled="disabled" @click="handleActions" />
      <ProxyButton :code="$ActionTypes.ADJUST" @click="handleActions" />
    </div>
    <div class="t-layout--basis t-mb-16 tree-collapse">
      <span class="el-icon-folder" @click="onExpandAll(true, 1)"> 展开</span>
      <span class="el-icon-folder-opened" @click="onExpandAll(false, 1)"> 收起</span>
    </div>
    <div class="t-layout--auto">
      <ProxyTree
        ref="proxyTree"
        :dataSource="dataSource"
        @click="onNodeClick"
        @register="(zTreeObj) => onRegister(1, zTreeObj)"
      />
    </div>
    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <section class="t-layout">
        <div class="t-layout--basis t-mb-16 tree-collapse" v-if="currentAction === $ActionTypes.ADJUST">
          <span class="el-icon-folder" @click="onExpandAll(true, 2)"> 展开</span>
          <span class="el-icon-folder-opened" @click="onExpandAll(false, 2)"> 收起</span>
        </div>
        <div class="t-layout--auto">
          <!-- 新增or编辑 -->
          <el-form
            v-if="[$ActionTypes.ADD, $ActionTypes.EDIT].includes(currentAction)"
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
                <el-form-item label="节点名称：" prop="name">
                  <el-input v-model="formData.name" maxlength="20"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="上级节点：" prop="parentId">
                  <ProxyTreeSelect
                    v-model="formData.parentId"
                    :data-source="treeData"
                    @change="onTreeNodeChange"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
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
              <span style="display: inline-block; color: #2849BB; margin: 30px 0; cursor: pointer;" @click="downloadTemplate">下载导入模板</span>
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
          <!-- 调整 -->
          <div v-if="currentAction === $ActionTypes.ADJUST">
            <ProxyTree
              ref="proxyTree2"
              :dataSource="dataSource"
              :draggable="true"
              @drop="onNodeDrop"
              @register="(zTreeObj) => onRegister(2, zTreeObj)"
            />
          </div>
        </div>
        <div class="t-layout--basis t-dialog-footer">
          <ProxyButton
            v-if="[$ActionTypes.ADD, $ActionTypes.EDIT, $ActionTypes.IMPORT].includes(currentAction) && !importResult"
            type="primary"
            :disabled="isLoading"
            @click="doSave(currentAction === $ActionTypes.IMPORT)"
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

<style lang="scss" scoped>
.tree-collapse {
  span {
    display: inline-block;
    font-size: 14px;
    cursor: pointer;

    &:hover {
      color: var(--t-color-primary);
    }

    & + span {
      margin-left: 16px;
    }
  }
}
</style>
