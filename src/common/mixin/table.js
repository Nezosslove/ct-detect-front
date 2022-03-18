export default {
  data () {
    return {
      /* 页码 */
      pageNum: 1,
      /* 页面大小数 */
      pageSize: 20,
      /* 总条数 */
      total: 0,
      /* 排序字段 */
      sort: '',
      /* 排序顺序 */
      direction: '',
      /* 是否高亮当前行 */
      highlightCurrentRow: false,
      /* 分页器最多显示多少个当前页 */
      pagerCount: 11,
      /* 是否显示分页 */
      showPagination: true,
      height: '100%',
      loading: true,
      tableData: [],
      selectedIds: []
    };
  },
  methods: {
    /**
     *重置表格相关数据
     *@author chenguang
     *@date 2020/12/13 14:09
     */
    resetTable () {
      this.pageNum = 1;
      this.pageSize = 20;
      this.total = 0;
      this.sort = '';
      this.selectedIds = [];
      this.direction = '';
      this.tableData = [];
    },
    /**
     *显示序号的情况下序号的排序方法
     *@author chenguang
     *@date 2020-09-05
     */
    indexFn (index) {
      return index + (this.pageNum - 1) * this.pageSize + 1;
    },
    /**
     *点击当前页码时触发
     *@author chenguang
     *@date 2020-09-08
     */
    handleCurrentChange (value) {
      this.pageNum = value;
      this.getList();
    },
    /**
     *点击每页显示多少条时触发
     *@author chenguang
     *@date 2020-09-08
     */
    handleSizeChange (value) {
      this.pageNum = 1;
      this.pageSize = value;
      this.getList();
    },
    /**
     *输入查询时触发
     *@author chenguang
     *@date 2020-09-08
     */
    handleSubmit () {
      this.pageNum = 1;
      this.getList();
    },
    /**
     *排序触发
     *@author chenguang
     *@date 2020-09-08
     */
    handleSort ({ column, prop, direction }) {
      this.sort = prop;
      this.direction = direction;
      this.getList();
    },
    /**
     *当选择项发生变化时会触发该事件
     *@author chenguang
     *@date 2020-09-15
     */
    selectionChange (selection) {
      this.selectedIds = selection.map(item => item.id);
    }
  }
};
