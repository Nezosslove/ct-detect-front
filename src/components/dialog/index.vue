<template>
  <div class="dialog-container" v-if="visible" >
    <div class="dialog-title" v-if="miniSize" @mousedown="drag"><!-- 弹窗头部拖拽 -->
      <h4 class="title">
        <span :class="`${icon} ct-dialog-icon`"></span>
        <span>{{title}}</span>
      </h4>
      <h5 class="tool">
        <span v-if="maximizable" :class="maxSize ? 'el-icon-copy-document' : 'el-icon-full-screen'" class="modal-btn" @click="maximize"></span>
        <span class="el-icon-error modal-btn" @click="handleClose"></span>
      </h5>
    </div>
    <div class="dialog-wrapper animate__animated animate__fadeInBottomRight" :style="modalStyle" ref="dialogWrapper" v-show="!miniSize">
      <div class="title-container" ref="title" @mousedown.self="drag">
        <h4 class="title" @mousedown="drag" :title="title">
          <span class="name" :style="{fontSize: fontSize + 'px'}">{{title}}</span>
        </h4>
        <h5 class="tool">
          <span v-if="maximizable" :class="maxSize ? 'el-icon-copy-document' : 'el-icon-full-screen'" class="modal-btn" @click.stop="maximize"></span>
          <span class="el-icon-error modal-btn" @click="handleClose"></span>
        </h5>
      </div>
      <div class="dialog-body" :style="{height: bodyHeight}">
        <div class="content-container" v-show="contentShow"  :style="[ {'overflow-y': isOverFlowHidden ? 'hidden' : 'auto'}, {height: showFooter ? 'calc(100% - 50px)' : '100%'} ]">
          <slot></slot>
        </div>
        <div v-if="showFooter" class="dialog-body-footer">
          <slot name="footer"></slot>
        </div>
      </div>
      <resizer
        v-if="resizable && !miniSize"
        :min-width="minWidth"
        :min-height="minHeight"
        :window-width="window.width"
        :window-height="window.height"
        @resize="handleModalResize"
      >
      </resizer>
    </div>
  </div>
</template>

<script>
import { transformNumber, inRange } from './util';
import Resizer from './resizer';
/**
 *弹窗组件
 *@author chenguang
 *@date 2021-07-14
 */
export default {
  components: {
    Resizer
  },
  data () {
    return {
      position: { // 弹窗相对于左上角的位置
        left: 0,
        top: 0
      },
      window: { // 窗口的宽度和高度
        width: 0,
        height: 0
      },
      modal: {
        width: 0,
        widthType: 'px',
        height: 0,
        heightType: 'px'
      },
      /* 是否显示内容框 */
      contentShow: true,
      miniSize: '',
      maxSize: ''
    };
  },
  props: {
    /* 弹窗是否显示 */
    visible: {
      type: Boolean,
      default: true
    },
    /* 宽度 */
    width: {
      type: [String, Number],
      default: '50%'
    },
    /* 内容太长是否显示滚动条，默认为显示 */
    isOverFlowHidden: {
      type: Boolean,
      default: false
    },
    /* 高度 */
    height: {
      type: [String, Number],
      default: '50%'
    },
    /* 最小宽度 */
    minWidth: {
      type: Number,
      default: 100,
      validator (value) {
        return value >= 0;
      }
    },
    /* 最小高度 */
    minHeight: {
      type: Number,
      default: 100,
      validator (value) {
        return value >= 0;
      }
    },
    /* 最大宽度 */
    maxWidth: {
      type: Number,
      default: Infinity
    },
    /* 最大高度 */
    maxHeight: {
      type: Number,
      default: Infinity
    },
    topContainerWidth: {
      type: Number
    },
    topContainerHeight: {
      type: Number
    },
    pivotX: {
      type: Number,
      default: 0.5,
      validator (value) {
        return value >= 0 && value <= 1;
      }
    },
    pivotY: {
      type: Number,
      default: 0.5,
      validator (value) {
        return value >= 0 && value <= 1;
      }
    },
    /* 弹框标题 */
    title: {
      type: String,
      default: ''
    },
    /* 题目的图标 */
    icon: {
      type: String,
      default: 'ct-icon-layers-blue'
    },
    fontSize: {
      type: Number,
      default: 13
    },
    /* 是否可放大缩小 */
    resizable: {
      type: Boolean,
      default: true
    },
    /* 是否可拖拽 */
    draggable: {
      type: Boolean,
      default: true
    },
    /* 是否可最大化 */
    maximizable: {
      type: Boolean,
      default: true
    },
    /* 是否可最小化 */
    minimizable: {
      type: Boolean,
      default: true
    },
    /* 是否处于最大化状态 */
    isMaximize: {
      type: Boolean,
      default: false
    },
    /* 是否处于最小化状态 */
    isMinimize: {
      type: Boolean,
      default: false
    },
    /* 是否挂载至body元素下 */
    appendToBody: {
      type: Boolean,
      default: true
    },
    showFooter: {
      type: Boolean,
      default: true
    },
    beforeClose: {
      type: Function
    }
  },
  computed: {
    /**
     *真实的弹窗宽度
     *@author chenguang
     *@date 2021-07-15
     */
    trueModalWidth () {
      const { window, modal, minWidth, maxWidth } = this;
      const value = modal.widthType === '%'
        ? window.width / 100 * modal.width
        : modal.width;
      const max = Math.min(window.width, maxWidth);
      return inRange(minWidth, max, value);
    },
    /**
     *真实的弹窗高度
     *@author chenguang
     *@date 2021-07-15
     */
    trueModalHeight () {
      const { window, modal, minHeight, maxHeight } = this;
      const value = modal.heightType === '%'
        ? window.height / 100 * modal.height
        : modal.height;
      const max = Math.min(window.height, maxHeight);
      return inRange(minHeight, max, value);
    },
    /**
     *弹框内容高度
     *@author chenguang
     *@date 2021-07-15
     */
    bodyHeight () {
      return this.trueModalHeight - 48 - 16 + 'px';
    },
    /**
     *计算弹窗位置
     *@author chenguang
     *@date 2021-07-15
     */
    computedPosition () {
      const {
        window,
        position,
        pivotX,
        pivotY,
        trueModalWidth,
        trueModalHeight
      } = this;
      const maxLeft = window.width - trueModalWidth;
      const maxTop = window.height - trueModalHeight;
      const left = position.left + pivotX * maxLeft;
      const top = position.top + pivotY * maxTop;
      return {
        left: parseInt(inRange(0, maxLeft, left)),
        top: parseInt(inRange(0, maxTop, top))
      };
    },
    /**
     *弹框的位置及大小
     *@author chenguang
     *@date 2021-07-15
     */
    modalStyle () {
      return {
        top: this.computedPosition.top + 'px',
        left: this.computedPosition.left + 'px',
        width: this.trueModalWidth + 'px',
        height: this.trueModalHeight + 'px'
      };
    }
  },
  watch: {
    visible (value) {
      if (value) {
        if (this.appendToBody) { // 加载至body元素中
          document.body.appendChild(this.$el);
        }
      } else if (!this.visible) {
        this.handleClose();
      }
    },
    topContainerWidth () {
      this.handleWindowResize();
    },
    topContainerHeight () {
      this.handleWindowResize();
    }
  },
  created () {
    this.miniSize = this.isMinimize;
    this.maxSize = this.isMaximize;
    this.setInitialSize();
  },
  mounted () {
    window.addEventListener('resize', this.handleWindowResize);
    this.handleWindowResize();
  },
  methods: {
    /**
     *设置弹框的初始大小
     *@author chenguang
     *@date 2021-07-15
     */
    setInitialSize (outWidth, outHeight) {
      let width = 0;
      let height = 0;
      if (outWidth || outHeight) { // 有设定值
        width = transformNumber(outWidth);
        height = transformNumber(outHeight);
      } else { // 没有则使用默认值
        width = transformNumber(this.width);
        height = transformNumber(this.height);
      }
      const { modal } = this;
      modal.width = width.value;
      modal.widthType = width.type;
      modal.height = height.value;
      modal.heightType = height.type;
    },
    /**
     *当浏览器窗口大小改变时的回调
     *@author chenguang
     *@date 2021-07-15
     */
    handleWindowResize () {
      if (this.topContainerWidth && this.topContainerHeight) {
        this.window.width = this.deepClone(this.topContainerWidth);
        this.window.height = this.deepClone(this.topContainerHeight);
      } else {
        this.window.width = window.innerWidth;
        this.window.height = window.innerHeight;
      }
      this.locateDialog();
    },
    deepClone (data) {
      const type = this.getType(data);
      let obj;
      if (type === 'array') {
        obj = [];
      } else if (type === 'object') {
        obj = {};
      } else {
        // 不再具有下一层次
        return data;
      }
      if (type === 'array') {
        for (let i = 0, len = data.length; i < len; i++) {
          obj.push(this.deepClone(data[i]));
        }
      } else if (type === 'object') {
        for (const key in data) {
          obj[key] = this.deepClone(data[key]);
        }
      }
      return obj;
    },
    getType (obj) {
      // tostring会返回对应不同的标签的构造函数
      const toString = Object.prototype.toString;
      const map = {
        '[object Boolean]': 'boolean',
        '[object Number]': 'number',
        '[object String]': 'string',
        '[object Function]': 'function',
        '[object Array]': 'array',
        '[object Date]': 'date',
        '[object RegExp]': 'regExp',
        '[object Undefined]': 'undefined',
        '[object Null]': 'null',
        '[object Object]': 'object'
      };
      if (obj instanceof Element) {
        return 'element';
      }
      return map[toString.call(obj)];
    },
    /**
     *设置弹框距离左上角的位置
     *@author chenguang
     *@date 2021-07-15
     */
    locateDialog () {
      const {
        window,
        position,
        pivotX,
        pivotY,
        trueModalWidth,
        trueModalHeight
      } = this;
      const maxLeft = window.width - trueModalWidth;
      const maxTop = window.height - trueModalHeight;
      const left = position.left + pivotX * maxLeft;
      const top = position.top + pivotY * maxTop;
      this.position.left -= left - inRange(0, maxLeft, left);
      this.position.top -= top - inRange(0, maxTop, top);
    },
    /**
       * 最小化
       */
    minimize () {
      const { position } = this;
      this.maxSize = false;
      this.miniSize = !this.miniSize;
      const { modal } = this;
      if (this.miniSize) {
        const titleHeight = this.$refs.title.style.height;
        const height = transformNumber(titleHeight);
        modal.height = height.value;
        modal.heightType = height.type;
        this.contentShow = false;
      } else {
        position.left = 0;
        position.top = 0;
        this.contentShow = true;
        this.setInitialSize();
      }
    },
    /**
     *弹框最大化
     *@author chenguang
     *@date 2021-07-15
     */
    maximize () {
      const { position } = this;
      this.miniSize = false;
      this.maxSize = !this.maxSize;
      const { modal, window } = this;
      if (this.maxSize) {
        this.contentShow = true;
        modal.width = window.width;
        modal.height = window.height;
        modal.widthType = 'px';
        modal.heightType = 'px';
      } else {
        position.left = 0;
        position.top = 0;
        if (this.width === '100%' && this.height === '100%') {
          this.setInitialSize('50%', '50%');
        } else {
          this.setInitialSize();
        }
      }
      setTimeout(() => {
        this.$emit('resize');
      }, 100);
    },
    /**
     *拖拽(头部)
     *@author chenguang
     *@date 2021-07-15
     */
    drag (e) {
      const { position } = this;
      e.preventDefault();
      if (this.draggable) {
        const startX = e.clientX;
        const startY = e.clientY;
        const cachedPositionX = this.position.left;
        const cachedPositionY = this.position.top;
        document.onmousemove = e => { // 鼠标移动事件
          e.preventDefault();
          const moveX = e.clientX - startX; // 计算从开始的位置到现在移动到的位置的x、y轴的距离
          const moveY = e.clientY - startY;
          position.left = cachedPositionX + moveX; // 算出的距离再加上之前的位置得到新的位置
          position.top = cachedPositionY + moveY;
        };
        document.onmouseup = e => { // 鼠标左键弹起事件，说明此时已结束拖拽
          this.locateDialog();
          document.onmousemove = document.onmouseup = null;
          e.preventDefault();
        };
      }
    },
    /**
     *弹窗大小变化时(即人为拖拽右下角改变弹窗大小)
     *@author chenguang
     *@date 2021-07-15
     */
    handleModalResize (event) {
      const { modal, window } = this;
      if (modal.width >= window.width && modal.height >= window.height) {
        this.maxSize = true;
      } else {
        this.maxSize = false;
      }
      this.modal.widthType = 'px';
      this.modal.width = event.size.width;
      this.modal.heightType = 'px';
      this.modal.height = event.size.height;
      setTimeout(() => {
        this.$emit('resize');
      }, 100);
    },
    /**
     *关闭弹窗前的回调
     *@author chenguang
     *@date 2021-07-15
     */
    handleClose () {
      if (typeof this.beforeClose === 'function') {
        this.beforeClose(this.closeModal);
      } else {
        this.closeModal();
      }
    },
    /* 关闭弹窗 */
    closeModal () {
      const { position } = this;
      position.left = 0;
      position.top = 0;
      this.maxSize = false;
      this.miniSize = false;
      this.contentShow = true;
      this.setInitialSize();
      this.$emit('update:visible', false);
      this.$emit('close');
    }
  }
};
</script>

<style lang="scss" scoped>
  .dialog-container {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    z-index: 1999;
    .ct-icon-layers-blue:before {
      color: white;
    }
    .ct-dialog-icon {
      font-size: 16px;
      padding-right: 1px;
      &:before {
        color: black;
      }
    }
    .dialog-title {
      width: 9%;
      height: 32px;
      line-height: 32px;
      background: #F9F9F9 !important;
      overflow: hidden;
      cursor: move;
      color: white;
      .title {
        color: #1a1a1c;
        width: calc(100% - 92px);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding-left: 15px;
        font-size: 13px;
        float: left;
      }
      .tool {
        cursor: pointer;
        .modal-btn {
          display: inline-block;
          font-size: 22px;
          &:before {
            color: #666666;
            font-size: 24px;
            position: absolute;
            top: 8px;
            left: 14px;
          }
        }
      }
    }
    .dialog-wrapper {
      position: absolute;
      z-index: 10001;
      border: 1px;
      overflow: hidden;
      padding-bottom: 5px;
      border-radius: 10px;
      border-top: 0;
      background: white;
      box-sizing: border-box;
      .title-container {
        /*border-radius: 10px;*/
        height: 48px;
        line-height: 48px;
        /*background: #F9F9F9;*/
        background: url("./images/navigation_background.png");
        overflow: hidden;
        cursor: move;
        color: white;
        text-align: left;
        .title {
          color: #666666;
          width: calc(100% - 90px);
          padding-left: 5px;
          display: inline-flex;
          align-items: center;
          .ct-icon-layers-blue {
            padding-right: 5px;
          }
          .name {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            top: -20px;
            position: relative;
            font-size: 18px !important;
            color: white;
          }
        }
        .tool {
          float: right;
          padding-right: 5px;
          cursor: pointer;

          .modal-btn {
            display: inline-block;
            font-size: 12px;

            &:before {
              color: #ffffff;
              font-size: 24px;
              position: absolute;
              top: 14px;
              right: 35px;
            }
          }
        }
      }
      .el-icon-error:before {
        margin-right: -30px;
      }
      .dialog-body {
        height: 100%;
        display: flex;
        flex-flow: column;
        overflow: auto;
        .content-container {
          border-top: #E7E7E7 1px solid;
          padding: 12px 24px 0px;
          overflow: auto;
          border-bottom: 1px solid #ddd;
          box-sizing: border-box;
        }
      }
      .dialog-body-footer {
        padding: 12px 24px 0px;
        text-align: center;
      }
      /deep/.lzy-form-wrapper .form-container{
        height: 100% !important;
        overflow-y: auto;
        overflow-x: hidden;
      }
    }
  }
</style>
