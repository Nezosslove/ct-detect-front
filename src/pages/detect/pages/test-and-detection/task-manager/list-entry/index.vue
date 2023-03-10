<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <ProxyTable
        ref="proxyTable"
        :columns="columns"
        pagination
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
                <el-form-item label="" prop="taskDate">
                  <el-date-picker
                    v-model="searchForm.taskDate"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="任务日期"
                    end-placeholder="任务日期"
                    value-format="yyyy-MM-dd"
                  />
                </el-form-item>

                <el-form-item label="" prop="userName">
                  <el-input
                    v-model="searchForm.userName"
                    placeholder="指派的检测人"
                    clearable
                  />
                </el-form-item>
                <el-form-item label="" prop="status">
                  <el-input
                    v-model="searchForm.status"
                    placeholder="任务完成状态"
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
            :code="$ActionTypes.EDIT"
            type="text"
            text="设置封面"
            @click="(action) => handleActions(action, row)"
          />
          <ProxyButton
            :code="$ActionTypes.EXPORT"
            type="text"
            text="导出记录表"
            @click="(action) => handleActions(action, row)"
          />
        </template>
      </ProxyTable>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/task-manager';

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
          prop: 'taskRegisterName',
          label: '名称',
          minWidth: 160
        },
        {
          prop: 'createBy',
          label: '创建人',
          minWidth: 160
        },
        {
          prop: 'createDate',
          label: '创建时间',
          minWidth: 180,
          sortable: true
        },
        {
          prop: 'updateBy',
          label: '更新人',
          minWidth: 160
        },
        {
          prop: 'updateDate',
          label: '更新时间',
          minWidth: 180,
          sortable: true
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
        taskRegisterName: '',
        taskDate: '',
        status: '',
        userName: '',
        search: ''
      },
      selection: [],
      statusList: []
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
      const { taskDate, ...others } = searchForm;

      try {
        const { data } = await api.listJson({
          pageNum,
          pageSize,
          sort: sortColumn,
          direction: sortOrder,
          taskDateStart: taskDate[0] || '',
          taskDateEnd: taskDate[1] || '',
          ...others
        });

        if (data.code === 200) {
          const { operateBtn, tableList, statusList } = data.data;

          this.statusList = statusList || [];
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
      this.$emit('selection-change', this.selection.length);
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
          const { data } = await api.remove(selection);

          if (data.code === 200) {
            this.$message.success('删除成功!');
            this.selection = [];
            this.init();
          } else {
            this.$message.error(data.msg);
          }
        })
        .catch((e) => {});
    }
  }
};
</script>

<style scoped></style>
