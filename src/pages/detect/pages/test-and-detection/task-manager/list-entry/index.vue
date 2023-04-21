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
                  <el-select
                    v-model="searchForm.status"
                    placeholder="任务完成状态"
                    clearable
                  >
                    <el-option
                      v-for="status in statusList"
                      :key="status.id"
                      :label="status.displayName"
                      :value="status.displayValue"
                    />
                  </el-select>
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
        <template v-slot:status="{ row }">
          {{
            statusList.find((status) => status.displayValue === row.status)
              .displayName || ""
          }}
        </template>
        <template v-slot:actions="{ row }">
          <Authorized include="show" :canIAccess="actionButtons">
            <ProxyButton
              :code="$ActionTypes.SHOW"
              type="text"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
          <Authorized include="edit" :canIAccess="actionButtons">
            <ProxyButton
              :code="$ActionTypes.EDIT"
              type="text"
              @click="(action) => handleActions(action, row)"
            />
          </Authorized>
          <Authorized include="setCover" :canIAccess="actionButtons">
            <div
              style="color: #2849BB; cursor: pointer"
              @click="handleActions('设置封面', row)"
            >
              设置封面
            </div>
          </Authorized>
          <Authorized include="exportRecordReview" :canIAccess="actionButtons">
            <ProxyButton
              :code="$ActionTypes.EXPORT"
              type="text"
              text="导出记录表"
              @click="(action) => handleActions(action, row)"
          /></Authorized>
        </template>
      </ProxyTable>
      <ct-dialog
        :title="dialogTitle"
        :visible.sync="showDialog"
        :close-on-click-modal="false"
        width="70%"
        height="70%"
      >
        <div class="t-layout-inline t-h-100">
          <div class="t-layout--basis t-w-25">
            <ul class="t-list">
              <li
                v-for="(item, index) of docList"
                :key="item.id"
                :class="{ 'is-active': index === activeIndex }"
                @click="onViewDoc(item, index)"
                style="white-space: normal"
              >
                <!--{{ item.description }}-->
                {{ getFileTitle(item) }}
              </li>
            </ul>
          </div>
          <div class="t-layout--auto" v-loading="reportLoading">
            <div class="t-layout">
              <div class="t-layout--auto">
                <iframe
                  id="iframe"
                  style="width: 100%; height: 99%; border: 0"
                  :src="previewURL"
                />
              </div>
              <div v-if="previewURL" class="t-layout--basis">
                <div
                  style="
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 16px;
                  "
                >
                  <ProxyButton
                    :show-icon="false"
                    type="primary"
                    @click="doDownload"
                    >下 载</ProxyButton
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </ct-dialog>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/task-manager';
import OREApi from '@/api/test-and-detection/origin-record-export';
import { mapGetters } from 'vuex';
import { baseURL } from '@/common/js/ip';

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
          prop: 'taskRegisterName',
          label: '任务名称',
          minWidth: 160
        },
        {
          prop: 'taskDate',
          label: '任务日期',
          minWidth: 240,
          render (h, { row }) {
            const taskDate = `${row.taskDateStart} 至 ${row.taskDateEnd}`;
            return h(
              'span',
              {
                class: ''
              },
              taskDate
            );
          }
        },
        {
          prop: 'userNames',
          label: '指派的检测人',
          minWidth: 160
        },
        {
          prop: 'recordUserName',
          label: '指派的记录人',
          minWidth: 160
        },
        {
          prop: 'reviewUserName',
          label: '指派的复核人',
          minWidth: 160
        },
        {
          prop: 'status',
          label: '任务完成状态',
          minWidth: 160,
          useSlot: true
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
      statusList: [],

      reportLoading: true,
      showDialog: false,
      previewURL: '',
      docList: [],
      activeIndex: null,
      dialogTitle: ''
    };
  },
  computed: {
    ...mapGetters(['personalMsg']),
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
        case '设置封面':
          this.$emit('dispatch', { action, record });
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
          sort: sortColumn || 'createDate',
          direction: sortOrder || 'desc',
          taskDateStart: taskDate[0] || '',
          taskDateEnd: taskDate[1] || '',
          ...others
        });

        if (data.code === 200) {
          const { operateBtn, tableList, statusList } = data.data;

          this.statusList = statusList || [];
          this.actionButtons = Object.freeze(operateBtn || []);
          this.$emit('button-change', this.actionButtons);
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
    async doExport ({ id, taskRegisterName }) {
      this.dialogTitle = taskRegisterName;
      this.showDialog = true;
      this.exportID = id;
      this.activeIndex = null;
      this.docList = [];

      try {
        const { data } = await OREApi.export({ taskRegisterId: id });

        if (data.code === 200) {
          this.docList = Object.freeze(data.data);

          if (this.docList[0]) {
            this.onViewDoc(this.docList[0], 0);
          }
        }
      } catch (e) {}
    },
    onViewDoc (item, index) {
      if (this.activeIndex === index) {
        return;
      }
      const employeeNumber = this.personalMsg.employeeNumber || '';
      const pageNo = item.object.pageNo || '';

      this.activeIndex = index;
      const docId = item.description === '修改痕迹' ? item.object.recordReviewId : item.object.id;
      this.previewURL = `${baseURL}/report/reportJsp/showReport.jsp?rpx=${item.description}.rpx&id=${docId}&pageNo=${pageNo}&employeeNumber=${employeeNumber}`;
      this.reportLoading = true;
      document.querySelector('#iframe').onload = () => {
        this.reportLoading = false;
      };
    },
    doDownload () {
      const employeeNumber = this.personalMsg.employeeNumber || '';
      window.open(`${baseURL}/report/report/generalPdfFile?id=${this.exportID}&employeeNumber=${employeeNumber}`);
    },

    getFileTitle (item) {
      return item.object.pageNo ? `${item.description}(第${item.object.pageNo}页)` : item.description;
    }
  }
};
</script>

<style scoped></style>
