import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { DividendApplicationSchemas } from './dividend-application-schemas';

// Import OpenUI built-in components
import { Card, Input, FormControl, Label, Button, CheckBoxGroup, CheckBoxItem, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@openuidev/react-ui';
import { callMcpInterface } from '@/lib/mcp-client';
import { useEffect } from 'react';

// Card component definition (root container)
const CardDef = defineComponent({
  name: 'Card',
  props: z.object({
    children: z.array(z.any()).describe('子组件列表')
  }),
  description: '卡片容器组件，用于包装其他组件',
  component: ({ props, renderNode }) => {
    const children = Array.isArray(props?.children) ? props.children : [];
    return (
      <Card className="w-full">
        {children.map((child, index) => (
          <div key={index} className="w-full">
            {renderNode(child)}
          </div>
        ))}
      </Card>
    );
  }
});

// Form 1: InfoInputForm (合并险种选择+金额录入+领取方式)
const InfoInputFormDef = defineComponent({
  name: 'InfoInputForm',
  props: DividendApplicationSchemas['info-input'],
  description: '信息录入表单（险种选择+金额录入+领取方式），页面初始化调用edorPolicyDetails获取险种列表，点击确认触发endorRuleCheck(XQ)校验',
  component: ({ props, updateProps }) => {
    // 初始化接口：自动调用edorPolicyDetails获取险种列表
    useEffect(() => {
      callMcpInterface('edorPolicyDetails', {
        edorType: 'DB',
        contNo: props.contNo || '2026042100001'
      }).then(result => {
        if (result.success && result.data) {
          const riskInfoList = result.data.riskInfoList || [];
          updateProps({ riskInfoList });

          // 判断是否存在万能险种
          const hasUniversalRisk = riskInfoList.some((risk: any) =>
            risk.riskType === '4' && risk.appFlag === '1' && !risk.invaliDate
          );
          updateProps({ hasUniversalRisk });

          // 根据万能险判断更新领取方式列表（前端字典码）
          if (hasUniversalRisk) {
            updateProps({ payment: ['1', '2'] });  // 前端字典码："1"银行卡、"2"万能账户
          } else {
            updateProps({ payment: ['1'] });  // 仅银行卡
          }
          // 默认领取方式为银行卡（后端编码）
          updateProps({ getType: '2' });
        }
      });
    }, [props.contNo]);

    // 实时计算合计金额
    const sumGetMoney = props.amountInputs.reduce((sum, input) =>
      sum + parseFloat(input.liveGetMoney || '0'), 0
    ).toFixed(2);

    // 用户勾选险种
    const handleCheckboxChange = (checkedValues: string[]) => {
      updateProps({ selectedRisks: checkedValues });
    };

    // 用户输入领取金额
    const handleAmountChange = (riskCode: string, amount: string) => {
      const existingInput = props.amountInputs.find(i => i.riskCode === riskCode);
      const newInputs = existingInput
        ? props.amountInputs.map(input =>
            input.riskCode === riskCode ? { ...input, liveGetMoney: amount } : input
          )
        : [...props.amountInputs, { riskCode, liveGetMoney: amount }];
      updateProps({ amountInputs: newInputs, sumGetMoney });
    };

    // 用户选择领取方式（前端字典码 → 后端接口码映射）
    const handleGetTypeChange = (selectedPayment: string) => {
      // 前端字典码映射到后端接口码："1"(银行卡) → getType="2"，"2"(万能账户) → getType="6"
      const getTypeValue = selectedPayment === '1' ? '2' : '6';
      updateProps({ getType: getTypeValue });
    };

    // 点击"确认"按钮：触发openui-action event
    const handleConfirm = () => {
      // 使用当前payment值映射到后端getType
      const backendGetType = props.payment[0] === '1' ? '2' : '6';
      window.dispatchEvent(new CustomEvent('openui-action', {
        detail: {
          type: 'call_mcp_interface',
          interfaceName: 'endorRuleCheck',
          params: {
            edorType: 'DB',
            contNo: props.contNo || '2026042100001',
            checkPosition: 'XQ',
            riskInfoList: props.amountInputs,
            sumGetMoney,
            getType: backendGetType  // 提交后端编码
          },
          nextForm: backendGetType === '2' ? 'BankInfoForm' : 'ConfirmationForm',
          formData: {
            selectedRisks: props.selectedRisks,
            riskInfoList: props.riskInfoList,
            amountInputs: props.amountInputs,
            getType: backendGetType,
            sumGetMoney
          }
        }
      }));
    };

    return (
      <div className="w-full space-y-4 p-4">
        {/* 险种列表 */}
        <FormControl>
          <Label>选择领取险种</Label>
          <CheckBoxGroup>
            {props.riskInfoList.map((risk: any) => (
              <CheckBoxItem
                key={risk.riskCode}
                checked={props.selectedRisks.includes(risk.riskCode)}
                onCheckedChange={(checked: boolean) => {
                  if (checked) {
                    handleCheckboxChange([...props.selectedRisks, risk.riskCode]);
                  } else {
                    handleCheckboxChange(props.selectedRisks.filter(r => r !== risk.riskCode));
                  }
                }}
              >
                {risk.riskName} - ¥{risk.maxGetMoney}
              </CheckBoxItem>
            ))}
          </CheckBoxGroup>
        </FormControl>

        {/* 金额输入（每个已勾选险种） */}
        {props.selectedRisks.map(riskCode => {
          const risk = props.riskInfoList.find((r: any) => r.riskCode === riskCode);
          return (
            <FormControl key={riskCode}>
              <Label>{risk?.riskName} 领取金额</Label>
              <Input
                type="number"
                placeholder={`可领取: ¥${risk?.maxGetMoney}`}
                value={props.amountInputs.find(i => i.riskCode === riskCode)?.liveGetMoney || ''}
                onChange={(e: any) => handleAmountChange(riskCode, e.target.value)}
              />
            </FormControl>
          );
        })}

        {/* 合计金额显示 */}
        <div className="text-lg font-bold">
          合计领取金额: ¥{sumGetMoney}
        </div>

        {/* 领取方式选择 */}
        <FormControl>
          <Label>领取方式</Label>
          <Select onValueChange={(value: string) => handleGetTypeChange(value)}>
            <SelectTrigger>
              <SelectValue placeholder={props.getType === '2' ? '银行卡领取' : '万能账户领取'} />
            </SelectTrigger>
            <SelectContent>
              {props.payment.map(p => (
                <SelectItem key={p} value={p}>
                  {p === '1' ? '银行卡领取' : '万能账户领取'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormControl>

        {/* 确认按钮 */}
        <div className="mt-4">
          <Button
            variant="primary"
            size="medium"
            onClick={handleConfirm}
            disabled={props.selectedRisks.length === 0 || sumGetMoney === '0'}
          >
            确认
          </Button>
        </div>
      </div>
    );
  }
});

// Form 2: BankInfoForm (银行卡领取场景)
const BankInfoFormDef = defineComponent({
  name: 'BankInfoForm',
  props: DividendApplicationSchemas['bank-info'],
  description: '银行卡信息表单，初始化调用existBankInfoList获取已有银行卡，点击下一步调用saveEdorApplyData(2)',
  component: ({ props, updateProps }) => {
    // 初始化接口：调用existBankInfoList获取已有银行卡
    useEffect(() => {
      callMcpInterface('existBankInfoList', {
        businessType: 1  // 普通保单
      }).then(result => {
        if (result.success && result.data) {
          updateProps({ bankList: result.data || [] });
          // 默认填充第一张银行卡
          if (result.data.length > 0) {
            const firstBank = result.data[0];
            updateProps({
              bankInfo: {
                bankCode: firstBank.bankCode,
                bankName: firstBank.bankName,
                bankAccNo: firstBank.custAct,
                accName: firstBank.custName,
                bankMobile: firstBank.mobile
              }
            });
          }
        }
      });
    }, []);

    // 点击"下一步"按钮
    const handleNextStep = () => {
      window.dispatchEvent(new CustomEvent('openui-action', {
        detail: {
          type: 'call_mcp_interface',
          interfaceName: 'saveEdorApplyData',
          params: {
            edorOrderNo: props.edorOrderNo,
            saveType: '2',
            bankInfo: props.bankInfo
          },
          nextForm: 'ConfirmationForm',
          formData: { bankInfo: props.bankInfo }
        }
      }));
    };

    return (
      <div className="w-full space-y-4 p-4">
        <FormControl>
          <Label>选择银行卡</Label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder={props.bankInfo.bankName || '请选择银行卡'} />
            </SelectTrigger>
            <SelectContent>
              {props.bankList.map((b: any) => (
                <SelectItem key={b.bankCode} value={b.bankCode}>
                  {b.bankName} ({b.custAct.slice(-4)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormControl>

        <FormControl>
          <Label>银行卡号</Label>
          <Input value={props.bankInfo.bankAccNo} />
        </FormControl>

        <FormControl>
          <Label>持卡人姓名</Label>
          <Input value={props.bankInfo.accName} />
        </FormControl>

        <FormControl>
          <Label>银行预留手机号</Label>
          <Input value={props.bankInfo.bankMobile} />
        </FormControl>

        <div className="mt-4">
          <Button variant="primary" onClick={handleNextStep}>
            下一步
          </Button>
        </div>
      </div>
    );
  }
});

// Form 3: ConfirmationForm
const ConfirmationFormDef = defineComponent({
  name: 'ConfirmationForm',
  props: DividendApplicationSchemas['confirmation'],
  description: '信息确认表单，初始化调用queryEdorApplyData回显申请数据，点击确认跳转VerificationForm',
  component: ({ props, updateProps }) => {
    // 初始化接口：调用queryEdorApplyData
    useEffect(() => {
      callMcpInterface('queryEdorApplyData', {
        edorOrderNo: props.edorOrderNo
      }).then(result => {
        if (result.success && result.data) {
          updateProps(result.data);
        }
      });
    }, [props.edorOrderNo]);

    const handleConfirm = () => {
      window.dispatchEvent(new CustomEvent('openui-action', {
        detail: {
          type: 'navigate_to_form',
          nextForm: 'VerificationForm',
          formData: { edorOrderNo: props.edorOrderNo, contNo: props.contNo }
        }
      }));
    };

    return (
      <div className="w-full space-y-4 p-4">
        <Card className="mb-4">
          <div className="text-lg font-semibold mb-2">领取方式</div>
          <div>本次申请金额: ¥{props.sumGetMoney}</div>
          <div>领取至: {props.getType === '2' ? '银行卡' : '万能账户'}</div>
          {props.getType === '2' && props.bankInfo && (
            <div>收款银行卡: {props.bankInfo.bankName} ({props.bankInfo.bankAccNo.slice(-4)})</div>
          )}
        </Card>

        <Card className="mb-4">
          <div className="text-lg font-semibold mb-2">领取详情</div>
          {props.riskInfoList.map((risk: any, index: number) => (
            <div key={index}>
              {risk.riskName}: ¥{risk.liveGetMoney}
            </div>
          ))}
        </Card>

        <div className="mt-4">
          {props.getType === '2' && (
            <Button variant="ghost" onClick={() => window.history.back()}>
              修改银行卡
            </Button>
          )}
          <Button variant="primary" onClick={handleConfirm}>
            确认
          </Button>
        </div>
      </div>
    );
  }
});

// Form 4: VerificationForm
const VerificationFormDef = defineComponent({
  name: 'VerificationForm',
  props: DividendApplicationSchemas['verification'],
  description: '身份验证表单，初始化调用getMultRiskEdorAuth + getPhoneList，验证成功后点击提交申请触发edorSubmit',
  component: ({ props, updateProps }) => {
    // 初始化接口：自动调用getMultRiskEdorAuth获取认证方式
    useEffect(() => {
      callMcpInterface('getMultRiskEdorAuth', {
        edorType: 'DB',
        contNo: props.contNo || '2026042100001'
      }).then(result => {
        if (result.success && result.data) {
          updateProps({ method: result.data.method || ['1'] });
        }
      });
    }, []);

    // 短信验证场景：自动调用getPhoneList
    useEffect(() => {
      if (props.method[0] === '1') {
        callMcpInterface('getPhoneList', {}).then(result => {
          if (result.success && result.data) {
            updateProps({ phoneList: result.data.phoneList || [] });
          }
        });
      }
    }, [props.method]);

    // 点击"提交申请"按钮：触发openui-action event
    const handleSubmit = () => {
      window.dispatchEvent(new CustomEvent('openui-action', {
        detail: {
          type: 'call_mcp_interface',
          interfaceName: 'edorSubmit',
          params: {
            edorOrderNo: props.edorOrderNo,
            authMethod: 'sms'
          },
          nextForm: 'ResultPage',
          formData: {}
        }
      }));
    };

    return (
      <div className="w-full space-y-4 p-4">
        {props.method[0] === '1' && (
          <div>
            <FormControl>
              <Label>选择手机号</Label>
              <Select onValueChange={(value: string) => updateProps({ selectedPhone: value })}>
                <SelectTrigger>
                  <SelectValue placeholder={props.selectedPhone || '请选择手机号'} />
                </SelectTrigger>
                <SelectContent>
                  {props.phoneList.map((p: any) => (
                    <SelectItem key={p.phone} value={p.phone}>
                      {p.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            <FormControl>
              <Label>短信验证码</Label>
              <Input
                value={props.smsCode}
                onChange={(e: any) => updateProps({ smsCode: e.target.value })}
              />
            </FormControl>
          </div>
        )}

        {props.method[0] === '2' && (
          <div>
            <Button variant="secondary">开始人脸识别</Button>
          </div>
        )}

        <div className="mt-4">
          <Button variant="primary" onClick={handleSubmit}>
            提交申请
          </Button>
        </div>
      </div>
    );
  }
});

// Result Page: ResultPage
const ResultPageDef = defineComponent({
  name: 'ResultPage',
  props: DividendApplicationSchemas['result'],
  description: '申请结果页面，显示申请成功/失败、提示信息、后续操作指引',
  component: ({ props }) => {
    return (
      <div className="w-full space-y-4 p-4 text-center">
        <div className={`text-2xl font-bold mb-4 ${props.success ? 'text-green-600' : 'text-red-600'}`}>
          {props.success ? '申请成功' : '申请失败'}
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          {props.edorStatusDesc.map((desc: string, index: number) => (
            <div key={index} className="text-gray-700 mb-2">
              {desc}
            </div>
          ))}
        </div>

        {props.success && (
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-blue-700">
              {props.getType === '2'
                ? '领取金额预计在1-5个工作日内到账，请您耐心等待'
                : '转入万能账户成功'}
            </div>
            {props.edorStatus === '2' && (
              <div className="text-blue-700 mt-2">
                可在微信公众号查询变更进度
              </div>
            )}
          </div>
        )}

        <div className="mt-8">
          <Button
            variant="primary"
            size="large"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.close();
              }
            }}
          >
            返回
          </Button>
        </div>
      </div>
    );
  }
});

// Library export
export const DividendApplicationLibrary = createLibrary({
  root: "Card",
  components: [
    CardDef,
    InfoInputFormDef,
    BankInfoFormDef,
    ConfirmationFormDef,
    VerificationFormDef,
    ResultPageDef,
  ],
  componentGroups: [
    {
      name: "Forms",
      components: [
        "InfoInputForm",
        "BankInfoForm",
        "ConfirmationForm",
        "VerificationForm"
      ],
      notes: [
        "- InfoInputForm(合并Form): 初始化调用edorPolicyDetails，确认调用endorRuleCheck(XQ)",
        "- BankInfoForm: 初始化调用existBankInfoList，下一步调用saveEdorApplyData(2)",
        "- ConfirmationForm: 初始化调用queryEdorApplyData，确认跳转VerificationForm",
        "- VerificationForm: 初始化调用getMultRiskEdorAuth+getPhoneList，提交调用edorSubmit"
      ]
    },
    {
      name: "Pages",
      components: ["ResultPage"],
      notes: [
        "- ResultPage: 申请结果页面，显示成功/失败提示信息，流程结束节点"
      ]
    }
  ]
});