<template>
  <section class="vs-wrapper">
    <header class="vs-hd">
      <div></div>
      <div class="vs-title">
        <h2>试验检测一体化管理平台</h2>
      </div>
      <div></div>
    </header>
    <main class="vs-bd">
      <div class="vs-bd__left">
        <div>母体信息总览</div>
        <div class="maternal-list">
          <div v-for="item of maternal" class="maternal-list__item" :key="item.title">
            <h4 class="maternal-list__item-title">{{ item.title }}</h4>
            <div class="maternal-list__item-content">
              <svg-icon :size="64" :icon-class="item.icon" fill="currentColor" />
              <span class="maternal-list__item-value">
                <span>{{ item.value }}</span>
                <i>{{ item.unit }}</i>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div class="vs-bd__center">
        <div class="vs-nav">
          <div class="vs-nav-list">
            <div class="vs-nav-list__item">
              <span>实验室</span>
            </div>
            <div class="vs-nav-list__item">
              <span>外业</span>
            </div>
            <div class="vs-nav-list__item">
              <span>监测项目</span>
            </div>
          </div>
        </div>
        <div class="vs-map">
          <div ref="mapChart" style="width: 100%; height: 600px;"></div>
        </div>
      </div>
      <div class="vs-bd__right">
        <div></div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>实验室概况</h3>
          </div>
          <div class="vs-card__bd">
            <div class="laboratory-info-list">
              <div v-for="item of laboratoryCountInfo" class="laboratory-info-list__item" :key="item.title">
                <div class="laboratory-info-list__item-content">
                  <svg-icon :size="32" :icon-class="item.icon" fill="currentColor" />
                  <span class="laboratory-info-list__item-value">
                    <span>{{ item.value }}</span>
                  </span>
                </div>
                <h4 class="laboratory-info-list__item-title">{{ item.title }}</h4>
              </div>
            </div>
          </div>
        </div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>重点监管试验任务数量</h3>
          </div>
          <div class="vs-card__bd">
            <div ref="taskNumber" style="width: 100%; height: 120px;"></div>
          </div>
        </div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>重点监管试验任务</h3>
          </div>
          <div class="vs-card__bd">
            <div class="vs-tb">
              <div class="vs-tb__hd">
                <div class="vs-tb__row">
                  <div class="vs-tb__cell" v-for="col of detectTaskColumns" :key="col.prop">
                    {{ col.label }}
                  </div>
                </div>
              </div>
              <div class="vs-tb__bd">
                <div class="vs-tb__row" v-for="row of detectTasks" :key="row.id">
                  <div class="vs-tb__cell" v-for="col of detectTaskColumns" :key="col.prop">
                    {{ row[col.prop] }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>重点监管试验数据</h3>
          </div>
          <div class="vs-card__bd">
            <div ref="detectData" style="width: 100%; height: 200px;"></div>
          </div>
        </div>
      </div>
    </main>
  </section>
</template>

<script>
import './style.scss';
import * as echarts from 'echarts';
import DashboardAPI from '@/api/dashboard';
import geoAtlas from '@public/geoAtlas.json';

echarts.registerMap('gd', geoAtlas);

export function numberFormatter (val, length = 2) {
  if (val === null || val === undefined) {
    return val;
  }
  const [a, b = ''] = String(val).split('.');
  const float = b ? '.' + (b + '0000').slice(0, length) : '';

  return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + float;
}

export default {
  name: 'index',

  data () {
    return {
      maternal: [
        {
          title: '年度委托数量',
          icon: 'icon_number_annual_entrusted',
          value: numberFormatter(4565441),
          unit: '件'
        },
        {
          title: '年度报告数量',
          icon: 'icon_number_annual_reports',
          value: '',
          unit: '件'
        },
        {
          title: '年度项目数量',
          icon: 'icon_number_annual_project',
          value: '',
          unit: '件'
        },
        {
          title: '人员仪器数量',
          icon: 'icon_number_personnel_instruments',
          value: '',
          unit: '件'
        },
        {
          title: '年度应急次数',
          icon: 'icon_annual_emergency_response_times',
          value: '',
          unit: '件'
        }
      ],
      curLaboratoryName: '',
      laboratoryCountInfo: [
        {
          title: '持证人员数量(人)',
          icon: 'icon_number_certified_personnel',
          value: 0,
          unit: '件'
        },
        {
          title: '仪器设备数量',
          icon: 'icon_number_instruments_equipment',
          value: 0,
          unit: '件'
        },
        {
          title: '占地面积(㎡)',
          icon: 'icon_area_covered',
          value: 0,
          unit: '件'
        },
        {
          title: '授权参数数量',
          icon: 'icon_number_auth_params',
          value: 0,
          unit: '件'
        }
      ],
      detectTaskColumns: [
        {
          label: '试验类型',
          prop: 'a'
        },
        {
          label: '设备',
          prop: 'b'
        },
        {
          label: '人员',
          prop: 'c'
        },
        {
          label: '试验时间',
          prop: 'd'
        }
      ],
      detectTasks: Array.from({ length: 10 }).map((_, i) => ({
        id: i,
        a: '混凝土抗压试验',
        b: '万能压力机1',
        c: '张三、李四',
        d: '2022-15-22 15:55:55'
      }))
    };
  },

  mounted () {
    this.init();
  },

  methods: {
    init () {
      /** 母体信息总览 */
      this.getMaternal();
      this.getLaboratoryInfo();
      this.renderTaskNumberChart();
      this.renderDetectDataChart();
    },

    /** 实验室信息 */
    async getMaternal () {
      try {
        const { data } = await DashboardAPI.getMaternal();

        if (data.code === 200) {
          //
        }
      } catch (e) {}
    },

    /** 母体信息总览 */
    async getLaboratoryInfo () {
      try {
        const { data } = await DashboardAPI.getLaboratoryInfo({
          pageSize: 300,
          pageNum: 1
        });

        if (data.code === 200) {
          const { tableList } = data.data;

          this.laboratoryList = tableList;

          this.renderMapChart(tableList.map(v => ({
            ...v,
            name: v.deptName,
            value: (v.mapPoint || '').split(',')
          })));
        }
      } catch (e) {}
    },

    /** 视频列表 */
    async getVideoList (deptName) {
      try {
        const { data } = await DashboardAPI.getVideoList({
          pageSize: 300,
          pageNum: 1,
          deptName
        });

        if (data.code === 200) {
          //
        }
      } catch (e) {}
    },

    setLaboratoryCountInfo (data) {
      const { certifiedPersonNum = 0, areaCovered = 0, authorizationNum = 0 } = data || {};
      const { laboratoryCountInfo } = this;

      laboratoryCountInfo[0].value = numberFormatter(certifiedPersonNum);
      laboratoryCountInfo[1].value = numberFormatter(certifiedPersonNum);
      laboratoryCountInfo[2].value = numberFormatter(areaCovered);
      laboratoryCountInfo[3].value = numberFormatter(authorizationNum);
    },

    renderTaskNumberChart () {
      if (!this.taskNumberChart) {
        this.taskNumberChart = echarts.init(this.$refs.taskNumber);
      }
      const options = {
        grid: {
          containLabel: true,
          top: 30,
          right: 0,
          bottom: 0,
          left: 0
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisLine: {
            show: true,
            lineStyle: { color: '#CAE8EA', type: 'solid' }
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#CAE8EA'
          }
        },
        yAxis: {
          name: '单位: 项',
          nameTextStyle: {
            fontSize: 12,
            color: '#E6F7FFB2'
          },
          minInterval: 1,
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#CAE8EA'
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#E1FCFD',
              type: [10, 10]
            }
          }
        },
        series: [
          {
            type: 'bar',
            barWidth: 20,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#0EECE4' },
                { offset: 1, color: '#058FE7' }
              ])
            },
            data: [132, 66, 54, 37, 88, 136, 12]
          }
        ]
      };

      this.taskNumberChart.setOption(options);
    },

    renderDetectDataChart () {
      if (!this.detectDataChart) {
        this.detectDataChart = echarts.init(this.$refs.detectData);
      }
      const options = {
        grid: {
          containLabel: true,
          top: 30,
          right: 0,
          bottom: 10,
          left: 0
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          axisLine: {
            show: true,
            lineStyle: { color: '#CAE8EA', type: 'solid' }
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: false
          }
        },
        yAxis: {
          name: '力学钢绞线试验曲线',
          nameTextStyle: {
            fontSize: 12,
            color: '#E6F7FFB2'
          },
          minInterval: 1,
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#CAE8EA'
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#E1FCFD',
              type: [10, 10]
            }
          }
        },
        series: [
          {
            type: 'line',
            symbolSize: 0,
            smooth: true,
            lineStyle: {
              color: '#fff'
            },
            data: [132, 66, 54, 37, 88, 136, 12]
          }
        ]
      };

      this.detectDataChart.setOption(options);
    },

    renderMapChart (data = []) {
      if (this.mapChart) {
        this.mapChart.dispose();
        this.mapChart = null;
      }

      const mapChart = this.mapChart = echarts.init(this.$refs.mapChart);
      const options = {
        geo: {
          type: 'map',
          map: 'gd',
          selectedMode: false,
          roam: true,
          label: {
            show: true
          },
          padding: 0,
          itemStyle: {
            color: 'rgba(65,137,242,1)',
            borderColor: '#51d1ff'
          },
          emphasis: {
            itemStyle: {
              color: 'rgba(65,137,242,1)'
            }
          }
        },
        tooltip: {
          show: true,
          enterable: true,
          trigger: 'item',
          triggerOn: 'mousemove',
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          extraCssText: 'box-shadow: none',
          position: (point, params, dom, rect, size) => {
            return [rect.x, rect.y];
          },
          formatter: (params) => {
            const { data } = params;

            if (!data) {
              return '';
            }

            return (
              `<div class="map-tooltip">
                 <div class="map-tooltip__box">
                   <span class="map-tooltip__title">${data.deptName}</span>
                   <span class="map-tooltip__content">${data.location}</span>
                 </div>
               </div>`
            );
          }
        },
        series: [
          {
            type: 'effectScatter',
            coordinateSystem: 'geo',
            zlevel: 2,
            rippleEffect: {
              color: 'rgba(148,191,255,1)',
              number: 3,
              period: 4,
              brushType: 'fill',
              scale: 3
            },
            symbolSize: 16,
            itemStyle: {
              color: 'rgba(250,226,129,1)'
            },
            emphasis: {
              itemStyle: {
                color: 'rgba(39,255,234,1)'
              }
            },
            data
          }
        ]
      };

      mapChart.setOption(options);

      const length = data.length;
      let count = 0;

      if (length) {
        setInterval(() => {
          if (this.mapChart) {
            this.mapChart.dispatchAction({
              type: 'showTip',
              seriesIndex: 0,
              dataIndex: count
            });
          }
          this.setLaboratoryCountInfo(data[count]);
          count = (count + 1) % length;
        }, 1000 * 3);
      }
    }
  }
};
</script>
