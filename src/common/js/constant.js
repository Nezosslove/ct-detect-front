const constants = {
  whiteRequestList: [ // 请求白名单
    'authority/oauth/token',
    'back/testdetect/document/listJsonByModular',
    'upload/file/findBySessionId',
    'upload/file/getPreviewUrl',
    // app二维码
    'back/sys/bs/version/ios/open/token',
    'back/sys/bs/version/android/open/androidDownloadLink',
    'back/sys/bs/version/ios/open/getErWeiMa',
    'back/sys/bs/version/ios/removeCode',
    'upload/file/open/getPreviewUrl'
  ],
  systemCode: { // 系统编码 也是请求前缀
    back: 'back', // 控制中心
    authority: 'authority', // 权限中心
    upload: 'upload' // 上传服务
  },
  pageSizes: [20, 50, 100, 200], // 分页页码
  responseCode: { // 请求状态码
    OK: 200, // OK
    OPERATE_SUCCESS: 201, // 操作成功
    UNAUTHORIZED: 401, // 未经授权,无法访问
    INVALID_URL: 420, // 无效url
    UNLOGIN: 402, // 用户还未登录，请先登录
    FORBIDDEN: 403, // 禁止访问
    INVALID_TOKEN: 410, // 无效令牌
    REPEAT_SUBMIT: 412, // 请勿重复提交
    INVALID_DYNAMIC_CODE: 411, // 无效动态验证码
    FAILURE: 0, // 服务器错误，请联系管理员
    INTERFACE_EXCEPTION: 1, // 接口异常
    UN_UNIQUE_MENU_CODE: 211, // 菜单编码重复
    UPLOAD_FAILD: 600, // 上传失败
    UPLOAD_MERGE: 601, // 开始合并
    FAST_UPLOAD: 602, // 秒传
    CHUNK_UPLOAD_SUCCESS: 603, // 分片上传成功
    CHUNK_DAMAGE: 604, // 分片损坏
    FILE_MERGE: 605, // 文件仍在合并中，请耐心等待
    FILE_DAMAGE: 606, // 文件已损坏，请删除后重新上传
    REMOVE_FAILURE: 671, // 删除失败
    USER_DEPT_EXIT: 650, // 还有用户绑定在部门中,需清空部门用户，才能进行删除
    ROLE_REMOVE_FAILURE_EXIST_USER: 651, // 还有用户绑定在角色中,需清空角色用户，才能进行删除
    ROLE_DEPT_EXIT: 652, // 还有角色绑定在部门中,需清空部门角色，才能进行删除
    LOGIN_FAILURE: 1000, // 用户名或密码错误
    LOGIN_SUCCESS: 1001, // 登录成功
    BAD_VERIFYCODE: 1002, // 验证码错误
    FEIGN_FAILURE: 1003, // feign调用错误
    EMPTY_IDENTIFIER: 1003, // 文件标识符为空
    INVALID_FILE_TOKEN: 1004, // 非法上传令牌
    WRONG_CREDENTIAL: 1005, // 账号不存在
    WRONG_PASSWORD: 1006, // 用户名或密码错误
    USER_NOT_ACTIVE: 1007, // 账号仍未激活
    USER_LOCKED: 1008 // 账号已被锁定
  }
};

export default constants;
