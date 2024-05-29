<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <div class="form-header"><h3>任务信息</h3></div>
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
        <div class="form-header">
          <h3>桥梁基本状况</h3>
          <label v-if="!disabled" style="color: #2849BB; cursor: pointer">
            导入
            <input
              :value="fileValue"
              ref="file"
              type="file"
              hidden
              @change="(val) => handleFileChange(val)"
              accept=".xls,.xlsx"
            />
          </label>
          <label v-else style="color: #2849BB; cursor: pointer" @click="doExport">
            导出
          </label>
        </div>
        <el-form
          ref="elForm2"
          class="t-form-editable"
          :model="bridgeInfoVO"
          :rules="rules2"
          label-position="right"
          label-width="140px"
          size="small"
        >
          <table id="tableA">
            <thead>
              <tr>
                <th style="width: 30%">A 桥梁所处行政区划代码</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.areaCode"
                  />
                </td>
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
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.routeCode"
                  />
                </td>
                <th>2</th>
                <th>路线名称</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.routeName"
                  />
                </td>
                <th>3</th>
                <th>路线等级</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.routeGrade"
                  />
                </td>
              </tr>
              <tr>
                <th>4</th>
                <th>桥梁编号</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeCode"
                  />
                </td>
                <th>5</th>
                <th>桥梁名称</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeName"
                  />
                </td>
                <th>6</th>
                <th>桥位桩号</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgePositionNum"
                  />
                </td>
              </tr>
              <tr>
                <th>7</th>
                <th>功能类型</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.functionType"
                  />
                </td>
                <th>8</th>
                <th>被跨越道路（通路）名称</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.acrossRoadName"
                  />
                </td>
                <th>9</th>
                <th>被跨越道路（通路）桩号</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.acrossRoadNum"
                  />
                </td>
              </tr>
              <tr>
                <th>10</th>
                <th>设计载荷</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.designLoad"
                  />
                </td>
                <th>11</th>
                <th>桥梁坡度</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeGrade"
                  />
                </td>
                <th>12</th>
                <th>桥梁平曲线半径</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeFlatCurveRadius"
                  />
                </td>
              </tr>
              <tr>
                <th>13</th>
                <th>建成时间</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.buildDate"
                  />
                </td>
                <th>14</th>
                <th>设计单位</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.designUnit"
                  />
                </td>
                <th>15</th>
                <th>施工单位</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.constructionUnit"
                  />
                </td>
              </tr>
              <tr>
                <th>16</th>
                <th>监理单位</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.supervisionUnit"
                  />
                </td>
                <th>17</th>
                <th>业主单位</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.ownerUnit"
                  />
                </td>
                <th>18</th>
                <th>管养单位</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.custodyUnit"
                  />
                </td>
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
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeLength"
                  />
                </td>
                <th>20</th>
                <th>桥面总宽（m)</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeWidth"
                  />
                </td>
                <th>21</th>
                <th>车道宽度（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.laneWidth"
                  />
                </td>
              </tr>
              <tr>
                <th>22</th>
                <th>人行道宽度（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.sidewalkWidth"
                  />
                </td>
                <th>23</th>
                <th>护栏或防撞墙高度（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.guardrailHeight"
                  />
                </td>
                <th>24</th>
                <th>中央分隔带宽度</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.centralDividerWidth"
                  />
                </td>
              </tr>
              <tr>
                <th>25</th>
                <th>桥面标准净空（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeStandardClearance"
                  />
                </td>
                <th>26</th>
                <th>桥面实际净空（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeActualClearance"
                  />
                </td>
                <th>27</th>
                <th>桥下通航等级及标准净空（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="
                      bridgeInfoVO.bridgeInfo.underBridgeStandardClearance
                    "
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="2">28</th>
                <th rowspan="2">桥下实际净空</th>
                <td rowspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.underBridgeActualClearance"
                  />
                </td>
                <th rowspan="2">29</th>
                <th rowspan="2">引道总宽（m）</th>
                <td rowspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.approachWidth"
                  />
                </td>
                <th rowspan="2">30</th>
                <th rowspan="2">引道线形或曲线半径（m）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.approachCurveRadiusOne"
                  />
                </td>
              </tr>
              <tr>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.approachCurveRadiusTwo"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="2">31</th>
                <th rowspan="2">设计洪水频率及其水位</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.designFloodFrequencyOne"
                  />
                </td>
                <th rowspan="2">32</th>
                <th rowspan="2">历史洪水位</th>
                <td rowspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.historicalFloodLevel"
                  />
                </td>
                <th rowspan="2">33</th>
                <th rowspan="2">设计地震动峰值加速度系数</th>
                <td rowspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="
                      bridgeInfoVO.bridgeInfo.designEarthquakeCoefficient
                    "
                  />
                </td>
              </tr>
              <tr>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.designFloodFrequencyTwo"
                  />
                </td>
              </tr>
              <tr>
                <th>34</th>
                <th>桥面高程（m）</th>
                <td colspan="7">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeElevation"
                  />
                </td>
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
                <td colspan="9">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeHole"
                  />
                </td>
              </tr>
              <tr>
                <th>36</th>
                <th colspan="2">结构体系</th>
                <td colspan="9">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.structuralSystem"
                  />
                </td>
              </tr>
              <tr>
                <th
                  colspan="2"
                  :rowspan="2 + bridgeInfoVO.bridgeStructureKingpostList.length"
                >
                  上部结构形式与材料
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureKingpostList.length"
                >
                  37
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureKingpostList.length"
                >
                  主梁
                </th>
                <th>序号</th>
                <th colspan="2">孔号</th>
                <th colspan="3">结构形式</th>
                <th>材料</th>
                <td></td>
              </tr>
              <tr
                v-for="(
                  kingpost, index
                ) in bridgeInfoVO.bridgeStructureKingpostList"
                :key="kingpost.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="kingpost.holeNum"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="kingpost.structuralForm"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="kingpost.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureKingpostList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructureKingpostList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th
                  colspan="2"
                  :rowspan="
                    9 +
                    bridgeInfoVO.bridgeStructureDeckPavingList.length +
                    bridgeInfoVO.bridgeStructureExpansionJointList.length
                  "
                >
                  桥面系形式与材料<br />
                </th>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureDeckPavingList.length
                  "
                >
                  45
                </th>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureDeckPavingList.length
                  "
                >
                  桥面铺装
                </th>
                <th>序号</th>
                <th colspan="3">孔号</th>
                <th colspan="3">材料</th>
                <td />
              </tr>
              <tr
                v-for="(
                  deckPaving, index
                ) in bridgeInfoVO.bridgeStructureDeckPavingList"
                :key="deckPaving.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="deckPaving.holeNum"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="deckPaving.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureDeckPavingList.splice(
                        index,
                        1
                      )
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="3" />
                <td colspan="3" />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructureDeckPavingList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureExpansionJointList.length
                  "
                >
                  46
                </th>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureExpansionJointList.length
                  "
                >
                  伸缩缝
                </th>
                <th>序号</th>
                <th colspan="3">位置（墩台号）</th>
                <th colspan="3">形式材料</th>
                <td />
              </tr>
              <tr
                v-for="(
                  expansionJoint, index
                ) in bridgeInfoVO.bridgeStructureExpansionJointList"
                :key="expansionJoint.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="expansionJoint.position"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="expansionJoint.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureExpansionJointList.splice(
                        index,
                        1
                      )
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="3" />
                <td colspan="3" />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="
                      bridgeInfoVO.bridgeStructureExpansionJointList.push({})
                    "
                  />
                </th>
              </tr>
              <tr>
                <th rowspan="2">47</th>
                <th rowspan="2">人行道、路缘</th>
                <th>左</th>
                <td colspan="7">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.sidewalkLeft"
                  />
                </td>
              </tr>
              <tr>
                <th>右</th>
                <td colspan="7">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.sidewalkRight"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="2">48</th>
                <th rowspan="2">栏杆、护栏</th>
                <th>中护栏</th>
                <td colspan="7">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.centerFenceGuardrailGrade"
                  />
                </td>
              </tr>
              <tr>
                <th>边护栏</th>
                <td colspan="7">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.sideFenceGuardrailGrade"
                  />
                </td>
              </tr>
              <tr>
                <th>49</th>
                <th>照明、标志</th>
                <td colspan="8">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.lightingAndSign"
                  />
                </td>
              </tr>
              <tr>
                <th
                  colspan="2"
                  :rowspan="
                    12 +
                    bridgeInfoVO.bridgeStructureAbutmentList.length +
                    bridgeInfoVO.bridgeStructurePierList.length
                  "
                >
                  下部结构形式与材料
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureAbutmentList.length"
                >
                  50
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureAbutmentList.length"
                >
                  桥台
                </th>
                <th>序号</th>
                <th colspan="2">桥台号</th>
                <th colspan="3">形式</th>
                <th>材料</th>
                <td />
              </tr>
              <tr
                v-for="(
                  abutment, index
                ) in bridgeInfoVO.bridgeStructureAbutmentList"
                :key="abutment.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="abutment.abutmentNum"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="abutment.shape"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="abutment.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureAbutmentList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructureAbutmentList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th :rowspan="2 + bridgeInfoVO.bridgeStructurePierList.length">
                  51
                </th>
                <th :rowspan="2 + bridgeInfoVO.bridgeStructurePierList.length">
                  桥墩
                </th>
                <th>序号</th>
                <th colspan="2">桥墩号</th>
                <th colspan="3">形式</th>
                <th>材料</th>
                <td />
              </tr>
              <tr
                v-for="(pier, index) in bridgeInfoVO.bridgeStructurePierList"
                :key="pier.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="pier.pierNum"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="pier.shape"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="pier.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructurePierList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructurePierList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th rowspan="4">52</th>
                <th rowspan="4">锥坡、护坡</th>
                <th colspan="2">左（小桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.conicalSlopeLeftSmallPile"
                  />
                </td>
              </tr>
              <tr>
                <th colspan="2">右（小桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.conicalSlopeRightSmallPile"
                  />
                </td>
              </tr>
              <tr>
                <th colspan="2">左（大桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.conicalSlopeLeftBigPile"
                  />
                </td>
              </tr>
              <tr>
                <th colspan="2">右（大桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.conicalSlopeRightBigPile"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="4">53</th>
                <th rowspan="4">翼墙、耳墙</th>
                <th colspan="2">左（小桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.wingWallLeftSmallPile"
                  />
                </td>
              </tr>
              <tr>
                <th colspan="2">右（小桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.wingWallRightSmallPile"
                  />
                </td>
              </tr>
              <tr>
                <th colspan="2">左（大桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.wingWallLeftBigPile"
                  />
                </td>
              </tr>
              <tr>
                <th colspan="2">右（大桩号侧）</th>
                <td colspan="6">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.wingWallRightBigPile"
                  />
                </td>
              </tr>
              <tr>
                <th
                  colspan="2"
                  :rowspan="
                    4 +
                    bridgeInfoVO.bridgeStructureBasicsList.length +
                    bridgeInfoVO.bridgeStructureAnchorageList.length
                  "
                >
                  基础形式与材料
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureBasicsList.length"
                >
                  54
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureBasicsList.length"
                >
                  基础
                </th>
                <th>序号</th>
                <th colspan="2">墩台号</th>
                <th colspan="3">形式</th>
                <th>材料</th>
                <td />
              </tr>
              <tr
                v-for="(basic, index) in bridgeInfoVO.bridgeStructureBasicsList"
                :key="basic.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="basic.pierNum"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="basic.shape"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="basic.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureBasicsList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructureBasicsList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureAnchorageList.length
                  "
                >
                  55
                </th>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureAnchorageList.length
                  "
                >
                  锚碇（悬索桥）
                </th>
                <th>序号</th>
                <th colspan="2">位置</th>
                <th colspan="3">形式</th>
                <th>材料</th>
                <td />
              </tr>
              <tr
                v-for="(
                  anchorage, index
                ) in bridgeInfoVO.bridgeStructureAnchorageList"
                :key="anchorage.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="anchorage.pierNum"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="anchorage.shape"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="anchorage.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureAnchorageList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructureAnchorageList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th
                  colspan="2"
                  :rowspan="
                    9 +
                    bridgeInfoVO.bridgeStructureSupportList.length +
                    bridgeInfoVO.bridgeStructureCollisionFacilityList.length
                  "
                >
                  支座形式材料与附属设施
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureSupportList.length"
                >
                  56
                </th>
                <th
                  :rowspan="2 + bridgeInfoVO.bridgeStructureSupportList.length"
                >
                  支座
                </th>
                <th>序号</th>
                <th colspan="2">位置（墩台号）</th>
                <th colspan="3">形式</th>
                <th>材料</th>
                <td />
              </tr>
              <tr
                v-for="(
                  support, index
                ) in bridgeInfoVO.bridgeStructureSupportList"
                :key="support.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="support.position"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="support.shape"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="support.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureSupportList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeStructureSupportList.push({id: generateId()})"
                  />
                </th>
              </tr>
              <tr>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureCollisionFacilityList.length
                  "
                >
                  57
                </th>
                <th
                  :rowspan="
                    2 + bridgeInfoVO.bridgeStructureCollisionFacilityList.length
                  "
                >
                  桥梁防撞设施
                </th>
                <th>序号</th>
                <th colspan="2">位置</th>
                <th colspan="3">形式</th>
                <th>材料</th>
                <td />
              </tr>
              <tr
                v-for="(
                  collisionFacility, index
                ) in bridgeInfoVO.bridgeStructureCollisionFacilityList"
                :key="collisionFacility.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="collisionFacility.position"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="collisionFacility.shape"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="collisionFacility.material"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeStructureCollisionFacilityList.splice(
                        index,
                        1
                      )
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td colspan="2" />
                <td colspan="3" />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="
                      bridgeInfoVO.bridgeStructureCollisionFacilityList.push({})
                    "
                  />
                </th>
              </tr>
              <tr>
                <th rowspan="4">58</th>
                <th rowspan="4">航标及排水系统</th>
                <th rowspan="2">航标</th>
                <th colspan="4">位置</th>
                <th colspan="3">形式</th>
              </tr>
              <tr>
                <td colspan="4">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.beaconPosition"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.beaconForm"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="2">排水系统</th>
                <th colspan="4">位置</th>
                <th colspan="3">形式</th>
              </tr>
              <tr>
                <td colspan="4">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.drainageSystemPosition"
                  />
                </td>
                <td colspan="3">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.drainageSystemForm"
                  />
                </td>
              </tr>
              <tr>
                <th>59</th>
                <th>调治构造物</th>
                <td colspan="8">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.regulatingStructure"
                  />
                </td>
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
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.designDrawing"
                  />
                </td>
                <th>61</th>
                <th>设计文件</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.designDocument"
                  />
                </td>
                <th>62</th>
                <th>竣工图纸</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.completionDrawing"
                  />
                </td>
              </tr>
              <tr>
                <th>63</th>
                <th>施工文件（含施工缺陷处理）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.constructionDocument"
                  />
                </td>
                <th>64</th>
                <th>验收文件</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.acceptanceDocument"
                  />
                </td>
                <th>65</th>
                <th>行政审批文件</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.administrationApproveFile"
                  />
                </td>
              </tr>
              <tr>
                <th>66</th>
                <th>定期检查资料</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.periodicCheckData"
                  />
                </td>
                <th>67</th>
                <th>特殊检查资料</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.specialCheckData"
                  />
                </td>
                <th>68</th>
                <th>历次维修、加固资料</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.previousMaintenanceInfo"
                  />
                </td>
              </tr>
              <tr>
                <th>69</th>
                <th>其他档案</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.otherFile"
                  />
                </td>
                <th>70</th>
                <th>档案形式</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.fileForm"
                  />
                </td>
                <th>71</th>
                <th>建档时间（年/月）</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.filingDate"
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <table id="tableF">
            <colgroup>
              <col style="width: 5.5%" />
              <col style="width: 15.5%" />
              <col style="width: 15.5%" />
              <col style="width: 15.5%" />
              <col style="width: 15.5%" />
              <col style="width: 15.5%" />
              <col style="width: 5.5%" />
            </colgroup>
            <thead>
              <tr>
                <th colspan="7">F 桥梁检测评定历史</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>序号</th>
                <th>72</th>
                <th>73</th>
                <th>74</th>
                <th>75</th>
                <th>76</th>
                <td />
              </tr>
              <tr>
                <td />
                <th>评定时间</th>
                <th>检测类别</th>
                <th>桥梁技术状况评定结果/特殊检查结论</th>
                <th>处治对策</th>
                <th>下次检验时间</th>
                <td />
              </tr>
              <tr
                v-for="(history, index) in bridgeInfoVO.bridgeDetectHistoryList"
                :key="history.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="history.evaluateDate"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="history.detectType"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="history.bridgeEvaluateResult"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="history.treatmentStrategy"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="history.nextDetectDate"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeDetectHistoryList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeDetectHistoryList.push({id: generateId()})"
                  />
                </th>
              </tr>
            </tbody>
          </table>
          <table id="tableG">
            <colgroup>
              <col style="width: 5.5%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 7.07%" />
              <col style="width: 5.5%" />
            </colgroup>
            <thead>
              <tr>
                <th colspan="13">G 养护处治记录</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>序号</th>
                <th>77</th>
                <th>78</th>
                <th>79</th>
                <th>80</th>
                <th>81</th>
                <th>82</th>
                <th>83</th>
                <th>84</th>
                <th>85</th>
                <th>86</th>
                <th>87</th>
                <td />
              </tr>
              <tr>
                <td />
                <th>时间（段）</th>
                <th>处治类别（维修、加固、改造）</th>
                <th>处治原因</th>
                <th>处治范围</th>
                <th>工程费用（万元）</th>
                <th>经费来源</th>
                <th>处治质量评定</th>
                <th>建设单位</th>
                <th>设计单位</th>
                <th>施工单位</th>
                <th>监理单位</th>
                <td />
              </tr>
              <tr
                v-for="(
                  maintenanceRecord, index
                ) in bridgeInfoVO.bridgeMaintenanceRecordList"
                :key="maintenanceRecord.id"
              >
                <th>
                  {{ index + 1 }}
                </th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.evaluateDate"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.treatmentType"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.treatmentReason"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.treatmentScope"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.projectCost"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.fundSource"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.treatmentQualityEvaluation"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.buildUnit"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.designUnit"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.constructionUnit"
                  />
                </td>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="maintenanceRecord.supervisionUnit"
                  />
                </td>
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-minus"
                    @click="
                      bridgeInfoVO.bridgeMaintenanceRecordList.splice(index, 1)
                    "
                  />
                </th>
              </tr>
              <tr>
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <th>
                  <el-button
                    circle
                    :disabled="disabled"
                    icon="el-icon-plus"
                    @click="bridgeInfoVO.bridgeMaintenanceRecordList.push({id: generateId()})"
                  />
                </th>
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
                <th colspan="10">
                  H 需要说明的事项（含桥梁管养单位的变更情况）
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>89</th>
                <th>桥梁总体照片</th>
                <td colspan="3">
                  <ct-uploader
                    v-model="bridgeInfoVO.bridgeInfo.bridgeOverallSessionId"
                    :disabled="disabled"
                    :multiple="false"
                    :numberLimit="1"
                    accept=".png,.jpg,.jpeg,.gif,.bmp"
                    bucket="detectpublic"
                  />
                </td>
                <th>90</th>
                <th>桥梁正面照片</th>
                <td colspan="3">
                  <ct-uploader
                    v-model="bridgeInfoVO.bridgeInfo.bridgeFrontSessionId"
                    :disabled="disabled"
                    :multiple="false"
                    :numberLimit="1"
                    accept=".png,.jpg,.jpeg,.gif,.bmp"
                    bucket="detectpublic"
                  />
                </td>
              </tr>
              <tr>
                <th>91</th>
                <th>桥梁工程师</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.bridgeEngineerUserName"
                  />
                </td>
                <th>92</th>
                <th>填卡人</th>
                <td colspan="2">
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.cardFillerUserName"
                  />
                </td>
                <th>93</th>
                <th>填卡日期</th>
                <td>
                  <el-input
                    maxlength="50"
                    :disabled="disabled"
                    v-model="bridgeInfoVO.bridgeInfo.cardFillingDate"
                  />
                </td>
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
import { downloadBlob, gengerateRandom } from '@/common/js/utils';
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
      bridgeInfoVO: {
        bridgeDetectHistoryList: [],
        bridgeInfo: {},
        bridgeMaintenanceRecordList: [],
        bridgeStructureAbutmentList: [],
        bridgeStructureAnchorageList: [],
        bridgeStructureBasicsList: [],
        bridgeStructureCollisionFacilityList: [],
        bridgeStructureDeckPavingList: [],
        bridgeStructureExpansionJointList: [],
        bridgeStructureKingpostList: [],
        bridgeStructurePierList: [],
        bridgeStructureSupportList: []
      },
      isBridgeDetectList: [],
      projectRegisterList: [],
      statusList: [],
      userList: [],

      recordAndReviewUserList: [],
      type: '',

      file: null,
      fileValue: '',
      importResult: null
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
    rules2 () {
      return { a: 'f' };
    },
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
        bridgeInfoVO,
        entity,
        isBridgeDetectList,
        projectRegisterList,
        statusList,
        userList
      } = result;
      Object.assign(this.bridgeInfoVO, bridgeInfoVO);
      this.formData = entity;
      this.isBridgeDetectList = isBridgeDetectList;
      this.projectRegisterList = projectRegisterList;
      this.statusList = statusList;
      this.userList = userList;
      if (!add) {
        this.$set(this.formData, 'userIds', entity.userIds.split(','));
        this.handleUserIdsChange(this.formData.userIds);
        this.$set(this.formData, 'taskDate', [
          entity.taskDateStart,
          entity.taskDateEnd
        ]);
      }
    },
    fmtRequest (formData, bridgeInfoVO) {
      const { taskDate, userIds, ...others } = formData;
      return {
        bridgeInfoVO: this.isBridgeDetect ? bridgeInfoVO : {},
        taskRegister: {
          userIds: userIds.join(','),
          ...others,
          taskDateStart: taskDate?.[0] || '',
          taskDateEnd: taskDate?.[1] || ''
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
          const { data } = await api.save(
            this.fmtRequest(this.formData, this.bridgeInfoVO)
          );

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },

    // 导出桥梁基本信息表
    async doExport () {
      try {
        const { headers, data } = await api.exportBridge({
          bridgeInfoId: this.formData.id
        });

        downloadBlob(headers.filename, data);
      } catch (e) {}
    },
    // 选择检测人后更新记录人与复核人列表
    handleUserIdsChange (userIds) {
      this.recordAndReviewUserList = userIds.map((id) => {
        return this.userList.find((user) => user.id === id) || {};
      });
      this.$set(
        this.formData,
        'userNames',
        this.recordAndReviewUserList.map((user) => user.username).join(',')
      );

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
      this.$set(
        this.formData,
        'recordUserName',
        recordUserId ? this.recordAndReviewUserList.find((user) => user.id === recordUserId)
          .username : ''
      );
    },

    handleReviewUserChange (reviewUserId) {
      this.$set(
        this.formData,
        'reviewUserName',
        reviewUserId ? this.recordAndReviewUserList.find((user) => user.id === reviewUserId)
          .username : ''
      );
    },

    handleProjectChange (projectId) {
      this.$set(
        this.formData,
        'projectName',
        this.projectRegisterList.find((project) => project.id === projectId)
          .projectName
      );
    },

    async handleFileChange (e) {
      const file = e.target.files[0];

      if (!/.(xls|xlsx)$/.test(file.name)) {
        return this.$message.warning('请上传.xls或.xlsx格式文件！');
      }
      this.file = e.target.files[0];

      if (!this.file) {
        return this.$message.warning('请上传文件！');
      }

      const formData = new FormData();
      formData.append('multipartFile', this.file);
      formData.append('taskRegisterId', this.formData.id);

      const { data } = await api.importBridge(formData);
      if (data.code === 200) {
        this.onFileDelete();
        this.importResult = Object.freeze(data.data.bridgeInfoVO);
        this.$message.success('导入成功！');
        Object.assign(this.bridgeInfoVO, data.data.bridgeInfoVO);
      } else {
        this.$message.error(data.msg);
      }
    },
    onFileDelete () {
      this.file = null;
      this.fileValue = '';
    },
    generateId () {
      return gengerateRandom();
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
#tableB,
#tableE,
#tableC {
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

.form-header {
  padding: 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: mix(#2849BB, #fff, 15%);;
}
</style>
