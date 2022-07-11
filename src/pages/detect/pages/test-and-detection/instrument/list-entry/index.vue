<template>
  <div class="t-layout">
    <ProxyTable
      ref="proxyTable"
      :loading="loading"
      :columns="columns"
      :dataSource="dataSource"
      :current-page.sync="pageNum"
      :page-size.sync="pageSize"
      :total="total"
      @selection-change="onSelectionChange"
      @fetch="fetchData"
    >
      <template v-slot:header>
        <div class="t-layout-inline">
          <div class="t-layout--auto">
            <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.IMPORT" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.EXPORT" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
          </div>
          <div class="t-layout--basis t-layout-inline">
            <div>
              <el-input
                v-model="searchForm.search"
                size="small"
                @input="fetchData"
              />
            </div>
            <el-popover
              placement="bottom"
              title="高级搜索"
              width="800"
              trigger="click"
            >
              <el-form
                ref="search"
                :model="searchForm"
                label-position="right"
                label-width="100px"
                size="small"
              >
                <el-row :gutter="24">
                  <el-col :span="12">
                    <el-form-item label="名称" prop="name">
                      <el-input v-model="searchForm.name" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="编号" prop="code">
                      <el-input v-model="searchForm.code" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :span="12">
                    <el-form-item label="创建人" prop="createBy">
                      <el-input v-model="searchForm.createBy" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :span="24">
                    <div class="t-flex-end">
                      <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
                      <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
                    </div>
                  </el-col>
                </el-row>
              </el-form>
              <ProxyButton class="t-ml-16" slot="reference" :code="$ActionTypes.ADVANCE_SEARCH" />
            </el-popover>
          </div>
        </div>
      </template>
      <template v-slot:actions="{ row }">
        <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
      </template>
    </ProxyTable>
    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="60%"
      height="60%"
      @close="onDialogClose"
    >
      <div class="t-layout">
        <div class="t-layout--auto" v-if="importResult">
          <div style="margin: 24px 0;">成功： {{ importResult.successNum }}, 失败：{{ importResult.failNum }}</div>
          <table>
            <tr>
              <td>序号</td>
              <td>行</td>
              <td>错误信息说明</td>
            </tr>
            <tr v-for="(item, index) of importResult.importResultList" :key="index">
              <td>{{ index + 1 }}</td>
              <td>{{ item.lineNo }}</td>
              <td>{{ item.failReason }}</td>
            </tr>
          </table>
        </div>
        <template v-else>
          <div class="t-layout--auto">
            <span style="display: inline-block; color: #004D8C; margin: 30px 0; cursor: pointer;" @click="downloadTemplate">下载导入模块</span>
            <div>
              <span style="color: red;">*</span>待导入的数据：
              <label style="color: #004D8C; cursor: pointer;">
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
          <div class="t-layout--basis t-dialog-footer">
            <ProxyButton :code="$ActionTypes.SAVE" :show-icon="false" type="primary" @click="doSaveFile"></ProxyButton>
          </div>
        </template>
      </div>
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
table {
  width: 100%;
  border-collapse: collapse;

  td {
    padding: 8px;
    font-size: 14px;
    color: #646464;
    border: 1px solid #646464;
  }
}
</style>
