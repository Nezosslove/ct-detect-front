<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <h3>任务信息</h3>
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="项目名称：" prop="projectId">
              <el-select
                v-model="formData.projectId"
                :disabled="disabled || type === 'edit'"
                filterable
                @change="handleProjectChange"
              >
                <el-option
                  v-for="project in projectRegisterList"
                  :key="project.id"
                  :value="project.id"
                  :label="project.projectName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务名称：" prop="taskRegisterName">
              <el-input
                v-model="formData.taskRegisterName"
                maxlength="50"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="是否桥梁检测：" prop="isBridgeDetect">
              <el-select
                v-model="formData.isBridgeDetect"
                maxlength="50"
                :disabled="disabled"
              >
                <el-option
                  v-for="item in isBridgeDetectList"
                  :key="item.id"
                  :value="item.displayValue"
                  :label="item.displayName"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务日期：" prop="taskDate">
              <el-date-picker
                v-model="formData.taskDate"
                type="daterange"
                :disabled="disabled"
                value-format="yyyy-MM-dd"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="指派的检测人：" prop="userIds">
              <el-select
                v-model="formData.userIds"
                :disabled="disabled"
                multiple
                filterable
                clearable
                @change="handleUserIdsChange"
              >
                <el-option
                  v-for="user in userList"
                  :key="user.id"
                  :value="user.id"
                  :label="user.username"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="指派的记录人：" prop="recordUserId">
              <el-select
                v-model="formData.recordUserId"
                :disabled="disabled"
                clearable
                @change="handleRecordUserChange"
              >
                <el-option
                  v-for="user in recordAndReviewUserList"
                  :key="user.id"
                  :value="user.id"
                  :label="user.username"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="指派的复核人：" prop="reviewUserId">
              <el-select
                v-model="formData.reviewUserId"
                :disabled="disabled"
                clearable
                @change="handleReviewUserChange"
              >
                <el-option
                  v-for="user in recordAndReviewUserList"
                  :key="user.id"
                  :value="user.id"
                  :label="user.username"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务完成状态：" prop="status">
              <el-select
                v-model="formData.status"
                maxlength="50"
                :disabled="disabled"
              >
                <el-option
                  v-for="status in statusList"
                  :key="status.id"
                  :value="status.displayValue"
                  :label="status.displayName"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template v-if="isBridgeDetect">
        <h3>桥梁基本状况</h3>
        <el-form
          ref="elForm2"
          class="t-form-editable"
          :model="formData2"
          :rules="rules2"
          label-position="right"
          label-width="140px"
          size="small"
        >
          <table id="tableA">
            <thead>
            <tr>
              <th style="width: 30%">A 桥梁所处行政区划代码</th>
              <td><el-input v-model="formData2.areaCode"/></td>
            </tr>
            </thead>
          </table>
          <table id="tableB">
            <thead>
            <tr>
              <th colspan="9">B 行政识别数据</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <th>1</th>
              <th>路线编号</th>
              <td><el-input v-model="formData2.routeCode"/></td>
              <th>2</th>
              <th>路线名称</th>
              <td><el-input v-model="formData2.routeName"/></td>
              <th>3</th>
              <th>路线等级</th>
              <td><el-input v-model="formData2.routeGrade"/></td>
            </tr>
            <tr>
              <th>4</th>
              <th>桥梁编号</th>
              <td><el-input v-model="formData2.bridgeCode"/></td>
              <th>5</th>
              <th>桥梁名称</th>
              <td><el-input v-model="formData2.bridgeName"/></td>
              <th>6</th>
              <th>桥位桩号</th>
              <td><el-input v-model="formData2.bridgePositionName"/></td>
            </tr>
            <tr>
              <th>7</th>
              <th>功能类型</th>
              <td><el-input v-model="formData2.functionType"/></td>
              <th>8</th>
              <th>被跨越道路（通路）名称</th>
              <td><el-input  v-model="formData2.acrossRoadName"/></td>
              <th>9</th>
              <th>被跨越道路（通路）桩号</th>
              <td><el-input  v-model="formData2.acrossRoadNum"/></td>
            </tr>
            <tr>
              <th>10</th>
              <th>设计载荷</th>
              <td><el-input v-model="formData2.designLoad"/></td>
              <th>11</th>
              <th>桥梁坡度</th>
              <td><el-input v-model="formData2.bridgeGrade"/></td>
              <th>12</th>
              <th>桥梁平曲线半径</th>
              <td><el-input v-model="formData2.bridgeFlatCurveRadius"/></td>
            </tr>
            <tr>
              <th>13</th>
              <th>建成时间</th>
              <td><el-input v-model="formData2.buildDate"/></td>
              <th>14</th>
              <th>设计单位</th>
              <td><el-input v-model="formData2.designUnit"/></td>
              <th>15</th>
              <th>施工单位</th>
              <td><el-input v-model="formData2.constructionUnit"/></td>
            </tr>
            <tr>
              <th>16</th>
              <th>监理单位</th>
              <td><el-input v-model="formData2.supervisionUnit"/></td>
              <th>17</th>
              <th>业主单位</th>
              <td><el-input v-model="formData2.ownerUnit"/></td>
              <th>18</th>
              <th>管养单位</th>
              <td><el-input v-model="formData2.custodyUnit"/></td>
            </tr>
            </tbody>
          </table>
          <table id="tableC">
            <thead>
            <tr>
              <th colspan="9">C 桥梁技术指标</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <th>19</th>
              <th>桥梁全长</th>
              <td><el-input v-model="formData2.bridgeLength"/></td>
              <th>20</th>
              <th>桥面总宽（m)</th>
              <td><el-input v-model="formData2.bridgeWidth"/></td>
              <th>21</th>
              <th>车道宽度（m）</th>
              <td><el-input v-model="formData2.laneWidth"/></td>
            </tr>
            <tr>
              <th>22</th>
              <th>人行道宽度（m）</th>
              <td><el-input v-model="formData2.sidewalkWidth"/></td>
              <th>23</th>
              <th>护栏或防撞墙高度（m）</th>
              <td><el-input v-model="formData2.guardrailHeight"/></td>
              <th>24</th>
              <th>中央分隔带宽度</th>
              <td><el-input v-model="formData2.centralDividerWidth"/></td>
            </tr>
            <tr>
              <th>25</th>
              <th>桥面标准净空（m）</th>
              <td><el-input v-model="formData2.bridgeStandardClearance"/></td>
              <th>26</th>
              <th>桥面实际净空（m）</th>
              <td><el-input v-model="formData2.bridgeActualClearance"/></td>
              <th>27</th>
              <th>桥下通航等级及标准净空（m）</th>
              <td><el-input v-model="formData2.underBridgeStandardClearance"/></td>
            </tr>
            <tr>
              <th rowspan="2">28</th>
              <th rowspan="2">桥下实际净空</th>
              <td rowspan="2"><el-input v-model="formData2.underBridgeActualClearance"/></td>
              <th rowspan="2">29</th>
              <th rowspan="2">引道总宽（m）</th>
              <td rowspan="2"><el-input v-model="formData2.approachWidth"/></td>
              <th rowspan="2">30</th>
              <th rowspan="2">引道线形或曲线半径（m）</th>
              <td><el-input v-model="formData2.approachCurveRadius"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.approachCurveRadius"/></td>
            </tr>
            <tr>
              <th rowspan="2">31</th>
              <th rowspan="2">设计洪水频率及其水位</th>
              <td><el-input v-model="formData2.designFloodFrequency"/></td>
              <th rowspan="2">32</th>
              <th rowspan="2">历史洪水位</th>
              <td rowspan="2"><el-input v-model="formData2.historicalFloodLevel"/></td>
              <th rowspan="2">33</th>
              <th rowspan="2">设计地震动峰值加速度系数</th>
              <td rowspan="2"><el-input v-model="formData2.designEarthquakeCoefficient"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designFloodFrequency"/></td>
            </tr>
            <tr>
              <th>34</th>
              <th>桥面高程（m）</th>
              <td colspan="7"><el-input v-model="formData2.bridgeElevation"/></td>
            </tr>
            </tbody>
          </table>
          <table id="tableD">
            <colgroup>
              <col style="width: 5.5%" />
              <col style="width: 5.5%" />
              <col style="width: 5.5%" />
              <col style="width: 16.6%" />
              <col style="width: 7%" />
              <col style="width: 5%" />
              <col style="width: 12.55%" />
              <col style="width: 8.77%" />
              <col style="width: 4.5%" />
              <col style="width: 4.27%" />
              <col style="width: 17.55%" />
              <col style="width: 7%" />
            </colgroup>
            <thead>
            <tr>
              <th colspan="12">D 桥梁结构信息</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <th>35</th>
              <th colspan="2">桥梁分孔（m）</th>
              <td colspan="9"><el-input v-model="formData2.bridgeHole"/></td>
            </tr>
            <tr>
              <th>36</th>
              <th colspan="2">结构体系</th>
              <td colspan="9"><el-input v-model="formData2.structuralSystem"/></td>
            </tr>
            <tr>
              <th colspan="2" rowspan="2">上部结构形式与材料</th>
              <th rowspan="2">37</th>
              <th rowspan="2">主梁</th>
              <th>序号</th>
              <th colspan="2">孔号</th>
              <th colspan="3">结构形式</th>
              <th>材料</th>
              <td></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th colspan="2" rowspan="9">桥面系形式与材料<br /></th>
              <th rowspan="2">45</th>
              <th rowspan="2">桥面铺装</th>
              <th>序号</th>
              <th colspan="3">孔号</th>
              <th colspan="3">材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="2">46</th>
              <th rowspan="2">伸缩缝</th>
              <th>序号</th>
              <th colspan="3">位置（墩台号）</th>
              <th colspan="3">形式材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="2">47</th>
              <th rowspan="2">人行道、路缘</th>
              <th>左</th>
              <td colspan="7"><el-input v-model="formData2.sidewalkLeft"/></td>
            </tr>
            <tr>
              <th>右</th>
              <td colspan="7"><el-input v-model="formData2.sidewalkRight"/></td>
            </tr>
            <tr>
              <th rowspan="2">48</th>
              <th rowspan="2">栏杆、护栏</th>
              <th>中护栏</th>
              <td colspan="7"><el-input v-model="formData2.centerFenceGuardrailGrade"/></td>
            </tr>
            <tr>
              <th>边护栏</th>
              <td colspan="7"><el-input v-model="formData2.sideFenceGuardrailGrade"/></td>
            </tr>
            <tr>
              <th>49</th>
              <th>照明、标志</th>
              <td colspan="8"><el-input v-model="formData2.lightingAndSign"/></td>
            </tr>
            <tr>
              <th colspan="2" rowspan="12">下部结构形式与材料</th>
              <th rowspan="2">50</th>
              <th rowspan="2">桥台</th>
              <th>序号</th>
              <th colspan="2">桥台号</th>
              <th colspan="3">形式</th>
              <th>材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="2">51</th>
              <th rowspan="2">桥墩</th>
              <th>序号</th>
              <th colspan="2">桥墩号</th>
              <th colspan="3">形式</th>
              <th>材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="4">52</th>
              <th rowspan="4">锥坡、护坡</th>
              <th colspan="2">左（小桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.conicalSlopeLeftSmallPile"/></td>
            </tr>
            <tr>
              <th colspan="2">右（小桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.conicalSlopeRightSmallPile"/></td>
            </tr>
            <tr>
              <th colspan="2">左（大桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.conicalSlopeLeftBigPile"/></td>
            </tr>
            <tr>
              <th colspan="2">右（大桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.conicalSlopeRightBigPile"/></td>
            </tr>
            <tr>
              <th rowspan="4">53</th>
              <th rowspan="4">翼墙、耳墙</th>
              <th colspan="2">左（小桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.wingWallLeftSmallPile"/></td>
            </tr>
            <tr>
              <th colspan="2">右（小桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.wingWallRightSmallPile"/></td>
            </tr>
            <tr>
              <th colspan="2">左（大桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.wingWallLeftBigPile"/></td>
            </tr>
            <tr>
              <th colspan="2">右（大桩号侧）</th>
              <td colspan="6"><el-input v-model="formData2.wingWallRightBigPile"/></td>
            </tr>
            <tr>
              <th colspan="2" rowspan="4">基础形式与材料</th>
              <th rowspan="2">54</th>
              <th rowspan="2">基础</th>
              <th>序号</th>
              <th colspan="2">墩台号</th>
              <th colspan="3">形式</th>
              <th>材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="2">55</th>
              <th rowspan="2">锚碇（悬索桥）</th>
              <th>序号</th>
              <th colspan="2">位置</th>
              <th colspan="3">形式</th>
              <th>材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th colspan="2" rowspan="9">支座形式材料与附属设施</th>
              <th rowspan="2">56</th>
              <th rowspan="2">支座</th>
              <th>序号</th>
              <th colspan="2">位置（墩台号）</th>
              <th colspan="3">形式</th>
              <th>材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="2">57</th>
              <th rowspan="2">桥梁防撞设施</th>
              <th>序号</th>
              <th colspan="2">位置</th>
              <th colspan="3">形式</th>
              <th>材料</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td colspan="2"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="4">58</th>
              <th rowspan="4">航标及排水系统</th>
              <th rowspan="2">航标</th>
              <th colspan="4">位置</th>
              <th colspan="3">形式</th>
            </tr>
            <tr>
              <td colspan="4"></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th rowspan="2">排水系统</th>
              <th colspan="4">位置</th>
              <th colspan="3">形式</th>
            </tr>
            <tr>
              <td colspan="4"><el-input v-model="formData2.designLoad"/></td>
              <td colspan="3"><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th>59</th>
              <th>调治构造物</th>
              <td colspan="8"><el-input v-model="formData2.designLoad"/></td>
            </tr>
            </tbody>
          </table>
          <table id="tableE">
            <thead>
            <tr>
              <th colspan="9">E 桥梁档案资料</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <th>60</th>
              <th>设计图纸</th>
              <td><el-input v-model="formData2.designDrawing"/></td>
              <th>61</th>
              <th>设计文件</th>
              <td><el-input v-model="formData2.designDocument"/></td>
              <th>62</th>
              <th>竣工图纸</th>
              <td><el-input v-model="formData2.completionDrawing"/></td>
            </tr>
            <tr>
              <th>63</th>
              <th>施工文件（含施工缺陷处理）</th>
              <td><el-input v-model="formData2.constructionDocument"/></td>
              <th>64</th>
              <th>验收文件</th>
              <td><el-input v-model="formData2.designLoad"/></td>
              <th>65</th>
              <th>行政审批文件</th>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <th>66</th>
              <th>定期检查资料</th>
              <td><el-input v-model="formData2.periodicCheckData"/></td>
              <th>67</th>
              <th>特殊检查资料</th>
              <td><el-input v-model="formData2.specialCheckData"/></td>
              <th>68</th>
              <th>历次维修、加固资料</th>
              <td><el-input v-model="formData2.previousMaintenanceInfo"/></td>
            </tr>
            <tr>
              <th>69</th>
              <th>其他档案</th>
              <td><el-input v-model="formData2.otherFile"/></td>
              <th>70</th>
              <th>档案形式</th>
              <td><el-input v-model="formData2.fileForm"/></td>
              <th>71</th>
              <th>建档时间（年/月）</th>
              <td><el-input v-model="formData2.filingDate"/></td>
            </tr>
            </tbody>
          </table>
          <table id="tableF">
            <colgroup>
              <col style="width: 5.5%">
              <col style="width: 15.5%">
              <col style="width: 15.5%">
              <col style="width: 15.5%">
              <col style="width: 15.5%">
              <col style="width: 15.5%">
              <col style="width: 5.5%">
            </colgroup>
            <thead>
            <tr>
              <th colspan="7">F 桥梁检测评定历史</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <td>序号</td>
              <td>72</td>
              <td>73</td>
              <td>74</td>
              <td>75</td>
              <td>76</td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td>评定时间</td>
              <td>检测类别</td>
              <td>桥梁技术状况评定结果/特殊检查结论</td>
              <td>处治对策</td>
              <td>下次检验时间</td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            </tbody>
          </table>
          <table id="tableG">
            <colgroup>
              <col style="width: 5.5%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 7.07%">
              <col style="width: 5.5%">
            </colgroup>
            <thead>
            <tr>
              <th colspan="13">F 桥梁检测评定历史</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <td>序号</td>
              <td>77</td>
              <td>78</td>
              <td>79</td>
              <td>80</td>
              <td>81</td>
              <td>82</td>
              <td>83</td>
              <td>84</td>
              <td>85</td>
              <td>86</td>
              <td>87</td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td>时间（段）</td>
              <td>处治类别（维修、加固、改造）</td>
              <td>处治原因</td>
              <td>处治范围</td>
              <td>工程费用（万元）</td>
              <td>经费来源</td>
              <td>处治质量评定</td>
              <td>建设单位</td>
              <td>设计单位</td>
              <td>施工单位</td>
              <td>监理单位</td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            <tr>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
              <td><el-input v-model="formData2.designLoad"/></td>
            </tr>
            </tbody>
          </table>
          <table id="tableH">
            <colgroup>
              <col style="width: 5.5%" />
              <col style="width: 11.1%" />
              <col style="width: 16.6%" />
              <col style="width: 5.5%" />
              <col style="width: 11.1%" />
              <col style="width: 5.5%" />
              <col style="width: 11.1%" />
              <col style="width: 5.5%" />
              <col style="width: 11.1%" />
              <col style="width: 16.6%" />
            </colgroup>
            <thead>
            <tr>
              <th colspan="10">H 需要说明的事项（含桥梁管养单位的变更情况）</th>
            </tr>
            </thead>
            <tbody>
            <tr>
              <td>89</td>
              <td>桥梁总体照片</td>
              <td colspan="3"><el-input v-model="formData2.bridgeOverallSessionId"/></td>
              <td>90</td>
              <td>桥梁正面照片</td>
              <td colspan="3"><el-input v-model="formData2.bridgeFrontSessionId"/></td>
            </tr>
            <tr>
              <td>91</td>
              <td>桥梁工程师</td>
              <td><el-input v-model="formData2.bridgeEngineerUserId"/></td>
              <td>92</td>
              <td>填卡人</td>
              <td colspan="2"><el-input v-model="formData2.cardFillerUserId"/></td>
              <td>93</td>
              <td>填卡日期</td>
              <td><el-input v-model="formData2.cardFillingDate"/></td>
            </tr>
            </tbody>
          </table>
        </el-form>
      </template>

    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton
        :code="$ActionTypes.SAVE"
        :show-icon="false"
        type="primary"
        @click="doSave"
      />
    </div>
  </div>
</template>

<script>
import { validateRequired } from '@/common/js/shared';
import api from '@/api/test-and-detection/task-manager';

export default {
  name: 'editable',
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      disabled: false,
      formData: {},
      formData2: {},
      isBridgeDetectList: [],
      projectRegisterList: [],
      statusList: [],
      userList: [],

      recordAndReviewUserList: [],
      type: ''
    };
  },
  computed: {
    isAddAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.ADD;
    },
    rules () {
      return {
        projectId: [validateRequired()],
        taskRegisterName: [validateRequired()],
        isBridgeDetect: [validateRequired()],
        taskDate: [validateRequired()],
        userIds: [validateRequired()],
        status: [validateRequired()]
      };
    },
    rules2 () { return { a: 'f' }; },
    isBridgeDetect () {
      return this.formData?.isBridgeDetect === '1';
    }
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      this.type = action;
      switch (this.type) {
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
    fmtResult (result, add = false) {
      const {
        entity,
        isBridgeDetectList,
        projectRegisterList,
        statusList,
        userList
      } = result;

      this.formData = entity;
      this.isBridgeDetectList = isBridgeDetectList;
      this.projectRegisterList = projectRegisterList;
      this.statusList = statusList;
      this.userList = userList;
      if (!add) {
        this.$set(this.formData, 'userIds', entity.userIds.split(','));
        this.handleUserIdsChange(this.formData.userIds);
        this.$set(this.formData, 'taskDate', [entity.taskDateStart, entity.taskDateEnd]);
      }
    },
    fmtRequest (formData, formData2) {
      const { taskDate, userIds, ...others } = formData;
      const bridgeInfoVO = { bridgeInfo: formData2 };
      return {
        bridgeInfoVO,
        taskRegister: {
          taskDateStart: taskDate?.[0] || '',
          taskDateEnd: taskDate?.[1] || '',
          userIds: userIds.join(','),
          ...others
        }
      };
    },
    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = true;
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await api.add();

        if (data.code === 200) {
          this.fmtResult(data.data, true);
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
    doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          const { data } = await api.save(this.fmtRequest(this.formData, this.formData2));

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },
    // 选择检测人后更新记录人与复核人列表
    handleUserIdsChange (userIds) {
      this.recordAndReviewUserList = userIds.map((id) => {
        return this.userList.find((user) => user.id === id) || {};
      });
      this.$set(this.formData, 'userNames', this.recordAndReviewUserList.map((user) => user.username).join(','));

      ['recordUserId', 'reviewUserId'].forEach((userType) => {
        if (
          this.formData[userType] &&
          !this.recordAndReviewUserList.find(
            (user) => user.id === this.formData[userType]
          )
        ) {
          this.$set(this.formData, userType, '');
        }
      });
    },

    handleRecordUserChange (recordUserId) {
      this.$set(this.formData, 'recordUserName', this.recordAndReviewUserList.find((user) => user.id === recordUserId).username);
    },

    handleReviewUserChange (reviewUserId) {
      this.$set(this.formData, 'reviewUserName', this.recordAndReviewUserList.find((user) => user.id === reviewUserId).username);
    },

    handleProjectChange (projectId) {
      this.$set(this.formData, 'projectName', this.projectRegisterList.find((project) => project.id === projectId).projectName);
    }
  }
};
</script>
<style lang="scss" scoped>
table {
  width: 100%;
  border-collapse: collapse;
  border: #333333 solid 1px;
  thead {
    th {
      height: 43px;
      text-align: start;
      border: #333333 solid 1px;
    }
    td {
      height: 43px;
      border: #333333 solid 1px;
    }
  }
  tbody {
    th {
      height: 43px;
      font-weight: normal;
      border: #333333 solid 1px;
    }
    td {
      height: 43px;
      border: #333333 solid 1px;
    }
  }
}
#tableA {
  th {
    width: 30%;
  }
}
#tableB,#tableE,#tableC {
  tbody {
    tr {
      // 序号列
      th:nth-child(3n + 1) {
        width: 5.6%;
      }
      // 表头列
      th:nth-child(3n + 2) {
        width: 11%;
      }
      // 表项列
      td:nth-child(3n) {
        width: 16.6%;
      }
    }
  }
}
</style>
