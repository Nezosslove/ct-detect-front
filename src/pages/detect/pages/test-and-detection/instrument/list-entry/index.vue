<template>
  <div class="t-layout">
    <ProxyTable
      ref="proxyTable"
      :columns="columns"
      :dataSource="fetchData"
      @selection-change="onSelectionChange"
    >
      <template v-slot:header>
        <div class="mb-16">
          <Authorized include="add" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.ADD" @click="handleActions" />
          </Authorized>
          <Authorized include="import" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.IMPORT" @click="handleActions" />
          </Authorized>
          <Authorized include="export" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.EXPORT" @click="handleActions" />
          </Authorized>
          <Authorized include="remove" :canIAccess="actionButtons">
            <ProxyButton :code="$ActionTypes.REMOVE" :disabled="hasSelection" @click="handleActions" />
          </Authorized>
        </div>
        <el-form
          ref="search"
          :model="searchForm"
          size="small"
          inline
        >
          <el-form-item class="mb--0" prop="code">
            <el-input v-model="searchForm.code" placeholder="设备编号" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="name">
            <el-input v-model="searchForm.name" placeholder="设备名称" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="brandModel">
            <el-input v-model="searchForm.brandModel" placeholder="品牌类型" clearable/>
          </el-form-item>
          <el-form-item class="mb--0" prop="deptName">
            <el-input v-model="searchForm.deptName" placeholder="所属机构" clearable/>
          </el-form-item>
          <el-form-item class="mb--0">
            <ProxyButton :code="$ActionTypes.SEARCH" @click="handleActions" />
            <ProxyButton :code="$ActionTypes.RESET" @click="handleActions" />
          </el-form-item>
        </el-form>
      </template>
      <template v-slot:actions="{ row }">
        <Authorized include="show" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.SHOW" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
        <Authorized include="edit" :canIAccess="actionButtons">
          <ProxyButton :code="$ActionTypes.EDIT" type="text" @click="action => handleActions(action, row)" />
        </Authorized>
      </template>
    </ProxyTable>
    <input ref="file" type="file" hidden @change="handleFileChange" accept=".xls,.xlsx" />
    <ct-dialog
      title="导入结果"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
      @close="onDialogClose"
    >
      <div v-if="importResult" class="t-layout">
        <div class="t-layout--auto" style="font-size: 14px;">
          <div style="margin: 16px 0;">新增：{{ importResult.addNum }}条, 更新：{{ importResult.updateNum }}条, 失败：{{ importResult.failNum }}条</div>
          <div style="line-height: 2;">导入失败的数据：</div>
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
