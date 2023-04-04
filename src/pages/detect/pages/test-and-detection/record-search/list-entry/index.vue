<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :columns="columns"
        :dataSource="fetchData"
        pagination
      >
        <template v-slot:header>
          <div class="t-layout-inline">
            <div class="t-layout--auto">
              <el-form
                ref="search"
                :model="searchForm"
                inline
                label-position="right"
                label-width="100px"
                size="small"
              >
                <el-form-item label="" prop="projectName">
                  <el-input
                    v-model="searchForm.projectName"
                    placeholder="项目名称"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="deptName">
                  <el-input
                    v-model="searchForm.deptName"
                    placeholder="所属机构"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="taskRegisterName">
                  <el-input
                    v-model="searchForm.taskRegisterName"
                    placeholder="任务名称"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="tableName">
                  <el-input
                    v-model="searchForm.tableName"
                    placeholder="表名称"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="recordCode">
                  <el-input
                    v-model="searchForm.recordCode"
                    placeholder="使用的表编号"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="detectDate">
                  <el-date-picker
                    v-model="searchForm.detectDate"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="试验检测日期"
                    end-placeholder="试验检测日期"
                    value-format="yyyy-MM-dd"
                  />
                </el-form-item>
                <el-form-item label="" prop="equipmentNo">
                  <el-input
                    v-model="searchForm.equipmentNo"
                    placeholder="仪器设备"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="userNames">
                  <el-input
                    v-model="searchForm.userNames"
                    placeholder="检测人"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="">
                  <div class="t-flex-end">
                    <ProxyButton
                      :code="$ActionTypes.SEARCH"
                      @click="handleActions"
                    />
                    <ProxyButton
                      :code="$ActionTypes.RESET"
                      @click="handleActions"
                    />
                  </div>
                </el-form-item>
              </el-form>
            </div>
          </div>
        </template>
        <template v-slot:actions="{ row }">
          <Authorized include="show" :canIAccess="actionButtons">
            <ProxyButton
              :code="$ActionTypes.SHOW"
              type="text"
              text="查看记录表"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
          <Authorized include="export" :canIAccess="actionButtons">
            <ProxyButton
              :code="$ActionTypes.EXPORT"
              type="text"
              text="导出数据"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/record-search';
import { downloadBlob } from '@/common/js/utils';
import constants from '@/common/js/constant';

export default {
  name: 'ListEntry',
  data () {
    return {
      columns: Object.freeze([
        {
          label: '序号',
          type: 'index'
        },
        {
          prop: 'projectName',
          label: '项目名称',
          minWidth: 160
        },
        {
          prop: 'deptName',
          label: '所属机构',
          minWidth: 180
        },
        {
          prop: 'taskRegisterName',
          label: '任务名称',
          minWidth: 160
        },
        {
          prop: 'tableName',
          label: '表名称',
          minWidth: 180
        },
        {
          prop: 'recordCode',
          label: '使用的表编号',
          minWidth: 160
        },
        {
          prop: 'detectDate',
          label: '试验检测日期',
          sortable: true,
          minWidth: 180
        },
        {
          prop: 'equipmentNo',
          label: '仪器设备',
          minWidth: 160
        },
        {
          prop: 'userNames',
          label: '签名的检测人',
          minWidth: 160
        },
        {
          prop: 'createDate',
          label: '创建时间',
          sortable: true,
          minWidth: 180
        },
        {
          prop: 'actions',
          label: '操作',
          align: 'right',
          fixed: 'right',
          width: 110,
          useSlot: true
        }
      ]),
      actionButtons: [],
      record: {},
      searchForm: {
        projectName: '',
        tableName: '',
        deptName: '',
        taskRegisterName: '',
        detectDate: [],
        userNames: '',
        recordCode: '',
        equipmentNo: ''
      },
      selection: [],
      dataSource: []
    };
  },
  computed: {
    hasSelection ({ selection }) {
      return selection.length === 0;
    }
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
      this.$refs.proxyTable.fetch();
    },
    async handleActions (action, record) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          if (await this.checkBeforeRequest(action, record)) {
            this.$emit('dispatch', { action, record });
          }
          break;
        case $ActionTypes.RESET:
          this.doReset();
          break;
        case $ActionTypes.SEARCH:
          this.doSearch();
          break;
        case $ActionTypes.EXPORT:
          if (await this.checkBeforeRequest(action, record)) {
            await this.doExport(record);
          }
          break;
      }
    },
    async fetchData (query = {}, resolve) {
      const {
        currentPage: pageNum = 1,
        pageSize = 10000,
        sortColumn = 'createDate',
        sortOrder = 'desc'
      } = query;
      const { searchForm } = this;
      const { detectDate, ...others } = searchForm;
      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'name',
          detectDateStart: detectDate?.[0] || '',
          detectDateEnd: detectDate?.[1] || '',
          ...others
        });

        if (data.code === 200) {
          const { operateBtn, tableList, list } = data.data;
          this.dataSource = list || [];
          this.actionButtons = Object.freeze(operateBtn || []);
          this.$emit('button-change', this.actionButtons);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    doQuery () {
      this.init();
    },
    doSearch () {
      this.doQuery();
    },
    doReset () {
      this.$refs.search.resetFields();
      this.doQuery();
    },
    async doExport (record) {
      try {
        const { headers, data } = await api.export({ objId: record.objId });
        downloadBlob(headers.filename, data);
      } catch (e) {
        console.log(e);
      }
    },
    async checkBeforeRequest (action, record) {
      try {
        const checkResult = await api.check({
          objId: record.objId,
          projectId: record.projectId,
          type: action
        });
        if (checkResult.data.code === constants.responseCode.OK) {
          return true;
        } else {
          this.$message(checkResult.data.msg);
          return false;
        }
      } catch (e) {
        console.log(e);
      }
    }
  }
};
</script>

<style scoped></style>
