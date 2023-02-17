<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :columns="columns"
        :pagination="false"
        :dataSource="fetchData"
        @selection-change="onSelectionChange"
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
                  />
                </el-form-item>
                <el-form-item label="" prop="trustDept">
                  <el-input
                    v-model="searchForm.trustDept"
                    placeholder="委托单位"
                  />
                </el-form-item>
                <el-form-item label="" prop="trustDate">
                  <el-date-picker
                    v-model="searchForm.trustDate"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="委托日期"
                    end-placeholder="委托日期"
                    value-format="yyyy-MM-dd"
                  />
                </el-form-item>
                <el-form-item label="" prop="searchDeptIds">
                  <ProxyTreeSelect
                    v-model="searchForm.searchDeptIds"
                    :data-source="dataSource"
                    :filter="filterTreeNode"
                    placeholder="所属机构"
                    multiple
                    checkStrictly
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
          <ProxyButton
            :code="$ActionTypes.SHOW"
            type="text"
            @click="(action) => handleActions(action, row)"
          />
          <ProxyButton
            :code="$ActionTypes.EDIT"
            type="text"
            @click="(action) => handleActions(action, row)"
          />
          <ProxyButton
            :code="$ActionTypes.EXPORT"
            type="text"
            text="导出任务"
            @click="(action) => handleActions(action, row)"
          />
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/project-manager';
import Excel from 'exceljs';
import saveAs from 'file-saver';

export default {
  name: 'index',
  data () {
    return {
      columns: Object.freeze([
        {
          type: 'selection',
          fixed: 'left'
        },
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
          prop: 'trustDate',
          label: '委托日期',
          sortable: true,
          minWidth: 160
        },
        {
          prop: 'trustDept',
          label: '委托单位',
          minWidth: 160
        },
        {
          prop: 'deptNames',
          label: '所属机构',
          minWidth: 180
        },
        {
          prop: 'createBy',
          label: '创建人',
          minWidth: 160
        },
        {
          prop: 'createDate',
          label: '创建时间',
          sortable: true,
          minWidth: 180
        },
        {
          prop: 'updateBy',
          label: '更新人',
          minWidth: 160
        },
        {
          prop: 'updateDate',
          label: '更新时间',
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
        trustDept: '',
        projectName: '',
        trustDate: [],
        searchDeptIds: '',
        search: ''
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
    handleActions (action, record) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.EDIT:
          this.$emit('dispatch', { action, record });
          break;
        case $ActionTypes.RESET:
          this.doReset();
          break;
        case $ActionTypes.SEARCH:
          this.doSearch();
          break;
        case $ActionTypes.EXPORT:
          this.doExport(record);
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
      const { trustDate, ...others } = searchForm;
      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          listGridColumnInfo: 'name',
          trustDateStart: trustDate[0] || '',
          trustDateEnd: trustDate[1] || '',
          ...others
        });

        if (data.code === 200) {
          const { operateBtn, tableList, list } = data.data;

          this.dataSource = list || [];
          this.actionButtons = Object.freeze(operateBtn || []);
          resolve({ data: Object.freeze(tableList), total: data.total });
        }
      } catch (e) {}
    },
    async downloadTemplate () {
      try {
        const { data } = await api.getPublicURL({
          id: '8a7482ed813cbc760181b293e6bf0014'
        });

        if (data.code === 200) {
          window.open(data.data);
        }
      } catch (e) {}
    },
    onSelectionChange (val) {
      this.selection = val.map((item) => item.id);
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
    doRemove () {
      const { selection } = this;

      if (!selection || selection.length === 0) {
        return this.$message.info('请选择行数据');
      }

      this.$confirm('此操作将永久删除被选中的数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          const { data } = await api.remove({ ids: selection.join(',') });

          if (data.code === 200) {
            this.$message.success('删除成功!');
            this.selection = [];
            this.init();
          } else {
            this.$message.error(data.msg);
          }
        })
        .catch((e) => {});
    },
    doExport (record) {
      const EXCEL_TYPE =
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
      const workbook = new Excel.Workbook();
      workbook.created = new Date();
      workbook.modified = new Date();
      const worksheet = workbook.addWorksheet(); // 添加工作表
      worksheet.columns = [
        { header: '任务名称', key: 'projectName', width: 20 },
        { header: '是否桥梁检测', key: 'projectName', width: 20 },
        { header: '任务日期', key: 'projectName', width: 20 },
        { header: '指派的检测人', key: 'projectName', width: 20 },
        { header: '指派的记录人', key: 'projectName', width: 20 },
        { header: '指派的复核人', key: 'projectName', width: 20 },
        { header: '任务完成状态', key: 'projectName', width: 20 }
      ];
      workbook.xlsx.writeBuffer().then((buffer) => {
        const blob = new Blob([buffer], { type: EXCEL_TYPE });
        saveAs(blob, `${record.projectName}任务列表.xlsx`);
      });
    },
    filterTreeNode (treeNode) {
      return treeNode.type;
    }
  }
};
</script>

<style scoped></style>
