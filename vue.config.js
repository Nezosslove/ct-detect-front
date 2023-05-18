const path = require('path');
const glob = require('glob'); // 用于筛选文件
const CompressionWebpackPlugin = require('compression-webpack-plugin'); // gzip压缩
const TerserPlugin = require('terser-webpack-plugin'); // 用于在打包时配置删除控制台输出代码
const productionGzipExtensions = /\.(js|css|json|txt|html|ico|svg|png|jpg)(\?.*)?$/i; // 需要gzip压缩的静态文件
const argv = JSON.parse(process.env.npm_config_argv);
const systemCode = process.argv[3];
const prodSystemCode = process.argv[5];
const nodeEnv = process.env.NODE_ENV;
function resolve (dir) {
  return path.join(__dirname, dir);
}
const systemList = new Map([
  ['login', '登录页'],
  ['detect', '试验检测平台'],
  ['ioscode', 'app下载']
]);
/**
 * 静态公共css文件
 * @author chenguang
 * @date 2020/8/15
 */
const css = [
  `${getStaticRescourcesPrifix()}/static/css/normalize.css`
];
/**
 *静态公共js文件
 *@author chenguang
 *@date 2021/3/28 10:28
 */
const js = [
  `${getStaticRescourcesPrifix()}/static/plugin/ztree/jquery-3.6.0.min.js`,
  `${getStaticRescourcesPrifix()}/static/plugin/ztree/index.js`,
  `${getStaticRescourcesPrifix()}/static/plugin/jessibuca/jessibuca.js`,
  `${getStaticRescourcesPrifix()}/static/plugin/h265web/missile.js`,
  `${getStaticRescourcesPrifix()}/static/plugin/h265web/h265webjs-v20221106.js`
];
/**
 *获取静态资源的请求路径(开发环境与运行环境)
 *@author chenguang
 *@date 2020/11/17 11:14
 */
function getStaticRescourcesPrifix () {
  return nodeEnv === 'development' ? '' : `/${prodSystemCode}`;
}
/**
 * 插件加载
 * @author chenguang
 * @date 2020/8/18
 */
function handlePlugins () {
  return [
    // new BundleAnalyzerPlugin(), // 包大小分析 使用默认配置
    new CompressionWebpackPlugin({
      test: productionGzipExtensions, // 处理所有匹配此 {RegExp} 的资源
      threshold: 10240, // 只处理比这个值大的资源。按字节计算
      deleteOriginalAssets: false // 是否删除原资源
    })
  ];
}
/**
 * 配置pages实现多页面获取某文件夹下的html与js
 * @author chenguang
 * @date 2020/8/5
 */
function handleEntry (entry) {
  let arr = ['login']; // 只扫描这些系统,开发环境下有助于加快打包速度
  let devScanSystemCodeList = '';
  let scanAll = true; // 默认扫描打包所有系统
  let original = argv.original;
  let scanSystem = [];
  if (original.length !== 1) { // 长度不唯一,有参数
    original = original[argv.original.length - 1];
    if (original.startsWith('--system=')) { // 第三个启动参数必须以此参数名为开头
      scanAll = false; // 不扫描所有系统,默认按照配置进行扫描打包
      original = original.substr(9);
      scanSystem = original.split(',');
      console.error(scanSystem);
      if (scanSystem.length !== 0) {
        arr = arr.concat(scanSystem);
      }
    } else {
      scanAll = scanAllSystem();
    }
  } else {
    scanAll = scanAllSystem();
  }
  const entries = {};
  let entryBaseName = '';
  let entryPathName = '';
  let entryTemplate = '';
  if (nodeEnv === 'development') { // 开发环境
    let wrongSystemCode = '';
    for (const item of arr) {
      if (!systemList.has(item)) {
        wrongSystemCode += `${item} `;
      }
    }
    if (wrongSystemCode.length !== 0) {
      console.error('\x1B[31m%s\x1b[0m', `这些系统编码'${wrongSystemCode}'未匹配到对应的系统,请检查输入的系统编码是否正确`);
      console.error('\x1B[31m%s\x1b[0m', '即将退出当前启动流程');
      process.exit();
    }
  }
  glob.sync(entry).forEach(item => { // 扫描子系统包
    entryBaseName = path.basename(item, path.extname(item));
    entryTemplate = item.split('/').splice(-3);
    entryPathName = entryBaseName; // 正确输出js和html的路径
    if (nodeEnv !== 'development') { // 非开发环境进行单个打包操作
      if (systemList.has(prodSystemCode)) { // systemList.has(systemCode):判断打包命令中的子系统编码是否正确 yarn build --mode test login
        if (prodSystemCode === entryTemplate[1]) { // systemCode === entryTemplate[1]:判断子系统编码是否与当前的子系统包对应
          console.log('\x1B[33m%s\x1b[0m', '生产环境打包');
          console.log('\x1B[34m%s\x1b[0m', `即将打包的系统为  ${systemList.get(prodSystemCode)}`);
          entries[entryPathName] = getEntry(entryTemplate);
        }
      } else {
        console.error('\x1B[31m%s\x1b[0m', `未匹配到系统编码'${systemCode}'对应的系统,请检查输入的系统编码是否正确`);
        console.error('\x1B[31m%s\x1b[0m', '即将退出当前打包流程');
        process.exit();
      }
    } else { // 开发环境下进行
      console.log(entryTemplate[1]);
      if ((arr.includes(entryTemplate[1]) && systemList.has(entryTemplate[1])) || scanAll) {
        devScanSystemCodeList += ` ${systemList.get(entryTemplate[1])}`;
        entries[entryPathName] = getEntry(entryTemplate);
      } else if (!systemList.has(entryTemplate[1])) {
        console.error('\x1B[31m%s\x1b[0m', `未匹配到系统编码'${systemCode}'对应的系统,请检查输入的系统编码是否正确`);
        console.error('\x1B[31m%s\x1b[0m', '即将退出当前启动流程');
        process.exit(); // 退出项目启动流程
      }
    }
  });
  if (nodeEnv === 'development') {
    console.log('\x1B[34m%s\x1b[0m', '需要启动的系统有');
    console.log('\x1B[34m%s\x1b[0m', devScanSystemCodeList);
  }
  return entries;
}

/**
 *扫描所有系统
 *@author chenguang
 *@date 2020/11/17 16:15
 */
function scanAllSystem () {
  if (nodeEnv === 'development') {
    console.log('\x1B[31m%s\x1b[0m', '未找到系统启动参数配置,默认启动所有系统');
    console.log('\x1B[31m%s\x1b[0m', '提示: 系统启动配置参数名必须以“--system=”开头,多个系统以英文逗号隔开');
    console.log('\x1B[31m%s\x1b[0m', '例如: yarn serve --system=notice,back');
  }
  return true;
}

function getEntry (entryTemplate) {
  const entry = {
    entry: 'src/' + entryTemplate[0] + '/' + entryTemplate[1] + '/' + 'main.js',
    template: 'src/' + entryTemplate[0] + '/' + entryTemplate[1] + '/' + entryTemplate[2],
    title: entryTemplate[2],
    filename: entryTemplate[2],
    js: js, // 自定义属性,在对应html页面中会加载
    css: css // 自定义属性,在对应html页面中会加载
  };
  return entry;
}
const pages = handleEntry('./src/pages/**?/*.html');
const plugins = handlePlugins();
module.exports = {
  outputDir: 'dist/' + prodSystemCode,
  publicPath: nodeEnv !== 'development' ? `/${prodSystemCode}/` : '/',
  configureWebpack: {
    plugins: plugins,
    optimization: {
      minimize: nodeEnv !== 'development',
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            ecma: undefined,
            warnings: false,
            parse: {},
            compress: {
              // drop_console: true,
              drop_debugger: true
              // pure_funcs: ['console.log'] // 移除console
            }
          }
        })
      ]
    }
  },
  productionSourceMap: false, // 打包时不要map文件
  pages, // 入口配置
  chainWebpack: (config) => {
    config.resolve.alias
      .set('@', resolve('src'));
    config.resolve.alias
      .set('@public', resolve('public'));
    config.module
      .rule('svg')
      .exclude.add(resolve('src/common/icons'))
      .end();
    config.module
      .rule('swf')
      .test(/\.swf$/)
      .use('url-loader')
      .loader('url-loader')
      .options({
        limit: 10000
      });
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(resolve('src/common/icons'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]'
      }).end();
    config.plugins.delete('prefetch');
  },
  css: {
    // 将组件内的 CSS 提取到一个单独的 CSS 文件 (只用在生产环境中)
    // 也可以是一个传递给 `extract-text-webpack-plugin` 的选项对象
    extract: true,
    // 是否开启 CSS source map
    sourceMap: false,
    // 为预处理器的 loader 传递自定义选项。比如传递给
    // sass-loader 时，使用 `{ sass: { ... } }`
    loaderOptions: {}
  },
  devServer: {
    port: 31090,
    host: '0.0.0.0',
    proxy: {
      '/api': { // 后台api接口代理
        target: 'http://127.0.0.1:39060',
        ws: false,
        changeOrigin: true,
        pathRewrite: {
          '^/api': ''
        }
      },
      '/static/avatar': { // 用户头像地址
        target: 'http://127.0.0.1:9000',
        ws: false,
        changeOrigin: true,
        pathRewrite: {
          '^/static/avatar': '/avatar'
        }
      },
      '/socket': { // websocket
        target: 'http://127.0.0.1:39100',
        ws: true,
        changeOrigin: true,
        pathRewrite: {
          '^/socket': ''
        }
      }
    }
  },
  parallel: false // 是否为 Babel 或 TypeScript 使用 thread-loader vue-cli4.5版本需要关掉，不然无法执行分系统打包
};
