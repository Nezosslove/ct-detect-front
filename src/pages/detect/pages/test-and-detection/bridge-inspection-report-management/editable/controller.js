import api from '@/api/test-and-detection/bridge-inspection-report-management';
import { validateRequired } from '@/common/js/shared';

export default {
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      disabled: true,
      formData: {
        inspectionReportDetailList: []
      },
      isLoading: false,
      projectRegisterList: [],
      taskRegisterList: [],
      bridgeInfoList: [],
      partNameList: []
    };
  },
  computed: {
    rules () {
      return {
        name: [
          validateRequired()
        ],
        projectId: [
          validateRequired('change')
        ],
        taskRegisterId: [
          validateRequired('change')
        ],
        taskId: [
          validateRequired('change')
        ]
      };
    }
  },
  created () {
    this.init(this.params);
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          this.doShow(record);
          break;
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    async getListTaskRegister (projectId) {
      try {
        const { data } = await api.listTaskRegister({
          pageNum: 1,
          pageSize: 10000,
          projectId,
          sort: 'createDate',
          direction: 'desc'
        });

        if (data.code === 200) {
          this.taskRegisterList = Object.freeze(data.data.tableList || []);
        }
      } catch (e) {}
    },

    /** 项目变化 */
    handleProjectChange (val) {
      let result = null;

      if (val) {
        result = this.projectRegisterList.find(item => item.id === val);
      }

      this.formData.projectName = result ? result.projectName : '';
      this.$set(this.formData, 'taskRegisterId', []);

      this.taskRegisterList = [];
      this.bridgeInfoList = [];
      this.$set(this.formData, 'taskId', '');
      this.getListTaskRegister(val);
    },

    setBridgeInfoList (taskRegisterIdx) {
      this.bridgeInfoList = this.taskRegisterList.filter(item => taskRegisterIdx.includes(item.id));
    },

    /** 任务变化 */
    handleTaskChange (val) {
      this.setBridgeInfoList(val || []);
      this.formData.taskRegisterName = this.bridgeInfoList.map(item => item.taskRegisterName).join(',');
      this.$set(this.formData, 'taskId', '');
    },

    /** 桥梁基本状况变化 */
    handleBridgeInfoChange (val) {
      let result = null;

      if (val) {
        result = this.bridgeInfoList.find(item => item.id === val);
      }

      this.formData.bridgeInfoName = result ? result.taskRegisterName : '';
    },

    async fmtResult (result) {
      const { entity, projectRegisterList, partName } = result;

      this.projectRegisterList = Object.freeze(projectRegisterList || []);
      this.partNameList = Object.freeze(partName || []);

      if (entity.taskRegisterId) {
        entity.taskRegisterId = entity.taskRegisterId.split(',');
      } else {
        entity.taskRegisterId = [];
      }

      if (!entity.inspectionReportDetailList) {
        entity.inspectionReportDetailList = [];
      }

      entity.inspectionReportDetailList.push({
        isRowCreate: true
      });

      if (entity.projectId) {
        await this.getListTaskRegister(entity.projectId);

        if (entity.taskRegisterId.length) {
          this.setBridgeInfoList(entity.taskRegisterId);
        }
      }

      this.formData = entity;

      this.$nextTick(() => {
        this.$refs.elForm.clearValidate();
      });
    },

    handleRowCreate () {
      const inspectionReportDetailList = this.formData.inspectionReportDetailList;

      inspectionReportDetailList.splice(inspectionReportDetailList.length - 1, 0, {});
    },

    handleRowRemove (index) {
      const inspectionReportDetailList = this.formData.inspectionReportDetailList;

      inspectionReportDetailList.splice(index, 1);
    },

    async genReport (record) {
      try {
        await api.export({
          id: record.id
        });
      } catch (e) {}
    },

    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          this.isLoading = true;

          const { taskRegisterId, inspectionReportDetailList } = this.formData;

          const { data } = await api.save({
            ...this.formData,
            taskRegisterId: taskRegisterId ? taskRegisterId.join(',') : taskRegisterId,
            inspectionReportDetailList: inspectionReportDetailList.filter(item => !item.isRowCreate).map((item, index) => {
              return {
                ...item,
                sortOrder: index + 1
              };
            })
          });

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.genReport(data.data.entity);
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
            this.isLoading = false;
          }
        } else {
          this.isLoading = false;
        }
      });
    }
  }
};
