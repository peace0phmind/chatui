import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { DividendApplicationSchemas } from './dividend-application-schemas';

// Import OpenUI built-in components
import { Card, Input, FormControl, Label, Select, TextArea, Button, Checkbox } from '@openuidev/react-ui';

// Component definitions using OpenUI built-in components
const PolicyListEntryDef = defineComponent({
  name: 'PolicyListEntry',
  props: DividendApplicationSchemas['policy-list-entry'],
  description: '保单列表入口组件，显示保单列表并调用LB节点规则校验',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>保单号</Label>
          <Input placeholder="请输入保单号" />
        </FormControl>
        <FormControl>
          <Label>LB节点校验结果（"0"阻断，"1"通过）</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>校验结果描述（阻断原因）</Label>
          <TextArea placeholder="请输入校验结果描述（阻断原因）" />
        </FormControl>
        <FormControl>
          <Label>保全类型（红利领取）</Label>
          <Input placeholder="请输入保全类型（红利领取）" />
        </FormControl>
        <FormControl>
          <Label>校验节点位置</Label>
          <Input placeholder="请输入校验节点位置" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const InfoInputFormDef = defineComponent({
  name: 'InfoInputForm',
  props: DividendApplicationSchemas['info-input'],
  description: '信息录入表单组件，险种选择、领取金额录入、领取方式选择，触发XQ节点规则校验',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>保单号（从前序节点传递）</Label>
          <Input placeholder="请输入保单号（从前序节点传递）" />
        </FormControl>
        <FormControl>
          <Label>保全类型（红利领取）</Label>
          <Input placeholder="请输入保全类型（红利领取）" />
        </FormControl>
        <FormControl>
          <Label>选择的险种列表（Checkbox.Group）</Label>
          <Checkbox.Group>
            {/* Options will be populated from data */}
          </Checkbox.Group>
        </FormControl>
        <FormControl>
          <Label>险种名称（显示字段）</Label>
          <Input placeholder="请输入险种名称（显示字段）" />
        </FormControl>
        <FormControl>
          <Label>红利余额（元）- 从edorPolicyDetails接口返回</Label>
          <Input type="number" placeholder="请输入红利余额（元）- 从edorPolicyDetails接口返回" />
        </FormControl>
        <FormControl>
          <Label>临时结息（元）- 从edorPolicyDetails接口返回</Label>
          <Input type="number" placeholder="请输入临时结息（元）- 从edorPolicyDetails接口返回" />
        </FormControl>
        <FormControl>
          <Label>可领金额上限（派生字段）</Label>
          <Input type="number" placeholder="请输入可领金额上限（派生字段）" />
        </FormControl>
        <FormControl>
          <Label>本次领取金额（元）- 用户输入</Label>
          <Input type="number" placeholder="请输入本次领取金额（元）- 用户输入" />
        </FormControl>
        <FormControl>
          <Label>总领取金额（元）- 各险种领取金额之和</Label>
          <Input type="number" placeholder="请输入总领取金额（元）- 各险种领取金额之和" />
        </FormControl>
        <FormControl>
          <Label>领取方式（"2"银行卡，"6"万能账户）</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>XQ节点校验结果</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>校验结果描述（阻断原因）</Label>
          <TextArea placeholder="请输入校验结果描述（阻断原因）" />
        </FormControl>
        <FormControl>
          <Label>反洗钱补充资料页面URL（checkStatus=3时返回）</Label>
          <Input placeholder="请输入反洗钱补充资料页面URL（checkStatus=3时返回）" />
        </FormControl>
        <FormControl>
          <Label>身份证影像件（checkStatus=4时需要）</Label>
          <Input type="file" placeholder="请上传身份证影像件（checkStatus=4时需要）" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const PaymentInfoFormDef = defineComponent({
  name: 'PaymentInfoForm',
  props: DividendApplicationSchemas['payment-info'],
  description: '收付费信息表单组件，填写银行卡信息（银行卡领取场景）',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>银行名称（如"中国工商银行"）</Label>
          <Input placeholder="请输入银行名称（如"中国工商银行"）" />
        </FormControl>
        <FormControl>
          <Label>银行代码（用于API调用）</Label>
          <Input placeholder="请输入银行代码（用于API调用）" />
        </FormControl>
        <FormControl>
          <Label>银行卡号</Label>
          <Input placeholder="请输入银行卡号" />
        </FormControl>
        <FormControl>
          <Label>持卡人姓名</Label>
          <Input placeholder="请输入持卡人姓名" />
        </FormControl>
        <FormControl>
          <Label>银行预留手机号</Label>
          <Input placeholder="请输入银行预留手机号" />
        </FormControl>
        <FormControl>
          <Label>是否已签约银行卡</Label>
          <Input placeholder="请输入是否已签约银行卡" />
        </FormControl>
        <FormControl>
          <Label>银行签约验证码（新增银行卡时必填）</Label>
          <Input placeholder="请输入银行签约验证码（新增银行卡时必填）" />
        </FormControl>
        <FormControl>
          <Label>银行签约方式（决策字段）</Label>
          <Input placeholder="请输入银行签约方式（决策字段）" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const ConfirmationFormDef = defineComponent({
  name: 'ConfirmationForm',
  props: DividendApplicationSchemas['confirmation'],
  description: '信息确认组件，显示领取详情、险种详情、银行卡信息、万能账户费用提示',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>申请订单号</Label>
          <Input placeholder="请输入申请订单号" />
        </FormControl>
        <FormControl>
          <Label>领取总金额（元）</Label>
          <Input type="number" placeholder="请输入领取总金额（元）" />
        </FormControl>
        <FormControl>
          <Label>领取方式：2-银行卡领取，6-万能账户领取</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>险种信息列表</Label>
          <Checkbox.Group>
            {/* Options will be populated from data */}
          </Checkbox.Group>
        </FormControl>
        <FormControl>
          <Label>险种名称</Label>
          <Input placeholder="请输入险种名称" />
        </FormControl>
        <FormControl>
          <Label>红利余额（元）</Label>
          <Input type="number" placeholder="请输入红利余额（元）" />
        </FormControl>
        <FormControl>
          <Label>该险种领取金额（元）</Label>
          <Input type="number" placeholder="请输入该险种领取金额（元）" />
        </FormControl>
        <FormControl>
          <Label>银行卡信息（银行卡领取场景）</Label>
          <Input placeholder="请输入银行卡信息（银行卡领取场景）" />
        </FormControl>
        <FormControl>
          <Label>银行编码</Label>
          <Input placeholder="请输入银行编码" />
        </FormControl>
        <FormControl>
          <Label>银行名称</Label>
          <Input placeholder="请输入银行名称" />
        </FormControl>
        <FormControl>
          <Label>银行卡号</Label>
          <Input placeholder="请输入银行卡号" />
        </FormControl>
        <FormControl>
          <Label>账户持有人姓名</Label>
          <Input placeholder="请输入账户持有人姓名" />
        </FormControl>
        <FormControl>
          <Label>转入保费比例（万能账户领取场景，getType=6时必填）</Label>
          <Input type="number" placeholder="请输入转入保费比例（万能账户领取场景，getType=6时必填）" />
        </FormControl>
        <FormControl>
          <Label>初始费用（万能账户领取场景，getType=6时派生）</Label>
          <Input type="number" placeholder="请输入初始费用（万能账户领取场景，getType=6时派生）" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const VerificationFormDef = defineComponent({
  name: 'VerificationForm',
  props: DividendApplicationSchemas['verification'],
  description: '身份识别组件，获取认证方式并执行短信或人脸验证',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>申请订单号（从confirmation节点传递）</Label>
          <Input placeholder="请输入申请订单号（从confirmation节点传递）" />
        </FormControl>
        <FormControl>
          <Label>认证方式列表</Label>
          <Checkbox.Group>
            {/* Options will be populated from data */}
          </Checkbox.Group>
        </FormControl>
        <FormControl>
          <Label>主要认证方式</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>次要认证方式（组合认证时存在）</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>手机号列表（短信验证场景）</Label>
          <Checkbox.Group>
            {/* Options will be populated from data */}
          </Checkbox.Group>
        </FormControl>
        <FormControl>
          <Label>手机号码</Label>
          <Input placeholder="请输入手机号码" />
        </FormControl>
        <FormControl>
          <Label>是否主手机号</Label>
          <Input placeholder="请输入是否主手机号" />
        </FormControl>
        <FormControl>
          <Label>短信验证码</Label>
          <Input placeholder="请输入短信验证码" />
        </FormControl>
        <FormControl>
          <Label>短信验证成功标识</Label>
          <Input placeholder="请输入短信验证成功标识" />
        </FormControl>
        <FormControl>
          <Label>人脸识别URL</Label>
          <Input placeholder="请输入人脸识别URL" />
        </FormControl>
        <FormControl>
          <Label>人脸识别结果</Label>
          <Input placeholder="请输入人脸识别结果" />
        </FormControl>
        <FormControl>
          <Label>人脸识别是否成功</Label>
          <Input placeholder="请输入人脸识别是否成功" />
        </FormControl>
        <FormControl>
          <Label>人脸识别得分</Label>
          <Input type="number" placeholder="请输入人脸识别得分" />
        </FormControl>
        <FormControl>
          <Label>可回溯码（提交申请前获取）</Label>
          <Input placeholder="请输入可回溯码（提交申请前获取）" />
        </FormControl>
        <FormControl>
          <Label>申请提交状态</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>申请结果信息</Label>
          <Input placeholder="请输入申请结果信息" />
        </FormControl>
        <FormControl>
          <Label>申请结果代码："1"-成功，"2"-失败</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>申请结果消息</Label>
          <Input placeholder="请输入申请结果消息" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const ResultFormDef = defineComponent({
  name: 'ResultForm',
  props: DividendApplicationSchemas['result'],
  description: '申请结果组件，显示申请成功/失败，edorStatus+getType组合提示',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>申请状态：0=成功无需审批，2=成功需审批</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>领取方式：2=银行卡，6=万能账户</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>结果信息，申请失败时包含失败原因</Label>
          <Input placeholder="请输入结果信息，申请失败时包含失败原因" />
        </FormControl>
        <FormControl>
          <Label>结果代码：0=成功，2=失败</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <FormControl>
          <Label>H5渠道回调地址，用于返回保单列表</Label>
          <Input placeholder="请输入H5渠道回调地址，用于返回保单列表" />
        </FormControl>
        <FormControl>
          <Label>渠道类型：APP或H5</Label>
          <Select>
            {/* Options will be populated from validation rules */}
          </Select>
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

export const DividendApplicationLibrary = createLibrary({
  root: "Card",  // ← 添加root字段
  components: [
    PolicyListEntryDef,
    InfoInputFormDef,
    PaymentInfoFormDef,
    ConfirmationFormDef,
    VerificationFormDef,
    ResultFormDef,
  ]
});
