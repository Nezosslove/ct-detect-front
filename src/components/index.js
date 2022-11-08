import Vue from 'vue';
import dialog from './dialog/index';
import { RadioGroup, Radio, CheckboxGroup, Checkbox, Input, Option, TimePicker, DatePicker, ColorPicker, Button } from 'element-ui';
import select from './select/index';
import uploader from './uploader/index';
import SvgIcon from '@/components/svgIcon';
import table from '@/components/table';
import loading from '@/components/loading/loading';
import ctSelectTree from '@/components/selectTree/index';
import ProxyTable from './proxy-table';
import ProxyButton from './proxy-button';
import ProxyTree from './proxy-tree';
import ProxyTreeSelect from './proxy-tree-select';
import ProxySplitter from './proxy-splitter';

Vue.component('svg-icon', SvgIcon);
// 组件库的组件以ct-开头
Vue.component('ct-button', Button); // 按钮
Vue.component('ct-dialog', dialog); // 弹窗
Vue.component('ct-radio-group', RadioGroup); // 单选框组
Vue.component('ct-radio', Radio); // 单选框
Vue.component('ct-color', ColorPicker); // 颜色选择器
Vue.component('ct-checkbox-group', CheckboxGroup); // 多选框组
Vue.component('ct-checkbox', Checkbox); // 多选框
Vue.component('ct-input', Input); // 输入框
Vue.component('ct-select', select); // 下拉框
Vue.component('ct-option', Option); // 下拉框选项
Vue.component('ct-time-picker', TimePicker); // 时间选择器
Vue.component('ct-date-picker', DatePicker); // 日期选择器
Vue.component('ct-table', table); // 表格
Vue.component('ct-uploader', uploader); // 上传组件
Vue.component('ct-select-tree', ctSelectTree); // 默认下拉选择树
Vue.component('ProxyTable', ProxyTable);
Vue.component('ProxyButton', ProxyButton);
Vue.component('ProxyTree', ProxyTree);
Vue.component('ProxyTreeSelect', ProxyTreeSelect);
Vue.component('ProxySplitter', ProxySplitter);
Vue.directive('ctLoading', loading); // loading组件是以指令形式存在
