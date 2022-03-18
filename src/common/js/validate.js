/**
 * @description 判断是否为空（当input框失去焦点时触发）
 * @author wenruihuan
 * @date 2021-06-17
 */
function validateRequiredFn (rule, value, callback) {
  setTimeout(() => {
    console.log(value);
    if ((value !== 0 && !value) || (value + '').toString().trim() === '') {
      callback(new Error('* 非空选项!'));
    } else {
      callback();
    }
  });
}
/* 判断(选择下拉，radio单选框)是否为空（当值为改变的时候触发） */
const RequiredChange = { required: true, message: '*非空选项', trigger: 'change' };

/* 判断是否为空（当input框失去焦点时触发） */
const Required = { required: true, validator: validateRequiredFn, message: '* 非空选项', trigger: 'blur' };
export default {
  Required,
  RequiredChange
};
