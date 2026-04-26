import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { DividendApplicationSchemas } from './dividend-application-schemas';
import { Fragment } from 'react';

// Import OpenUI built-in components
import { Card, Input, FormControl, Label, Select, TextArea, Button, CheckBoxGroup, RadioGroup, Callout } from '@openuidev/react-ui';

/**
 * 红利领取流程 OpenUI Library（新版本）
 *
 * 流程ID: dividend-application
 * 版本: 2.0.0
 * 节点命名: welcome-policy-query、amount-confirmation等
 */

// ========== 节点1: 欢迎与保单查询 (welcome-policy-query) ==========

const WelcomePolicyQueryDef = defineComponent({
  name: 'WelcomePolicyQuery',
  props: DividendApplicationSchemas['welcome-policy-query'],
  description: '欢迎与保单查询组件，显示保单信息卡片，引导用户选择红利领取业务',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        {/* 欢迎消息 */}
        <Callout title="提示">
          您好！我是您的保单服务助手。请问有什么可以帮您？
        </Callout>

        {/* 保单信息卡片 */}
        <FormControl>
          <Label className="text-sm font-medium">保单号</Label>
          <Input value={props.policyNo ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { policyNo: e.target.value } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">产品名称</Label>
          <Input value={props.productName ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { productName: e.target.value } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">可领取金额</Label>
          <Input type="number" value={props.availableAmount?.toString() ?? ''} onChange={(e) => {
            const newAmount = parseFloat(e.target.value) || 0;
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { availableAmount: newAmount } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">保单状态</Label>
          <Input value={props.policyStatus ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { policyStatus: e.target.value } }
            }));
          }} />
        </FormControl>

        {/* 快捷选项按钮 */}
        <Button variant="primary" onClick={() => {
          const formData = { policyNo: props.policyNo, productName: props.productName, availableAmount: props.availableAmount, policyStatus: props.policyStatus };
          window.dispatchEvent(new CustomEvent('openui-action', {
            detail: { type: 'continue_conversation', message: '当前节点welcome-policy-query已完成，用户点击红利领取。请生成下一个节点amount-confirmation组件', formData }
          }));
        }}>
          红利领取
        </Button>

        <Button variant="secondary" onClick={() => {}}>
          查看明细
        </Button>

        <Button variant="outline" onClick={() => {}}>
          取消
        </Button>
      </Card>
    );
  }
});

// ========== 节点2: 领取金额确认 (amount-confirmation) ==========

const AmountConfirmationDef = defineComponent({
  name: 'AmountConfirmation',
  props: DividendApplicationSchemas['amount-confirmation'],
  description: '领取金额确认组件，支持全额领取或部分领取',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        {/* 显示可领取金额 */}
        <Callout title="提示" type="info">
          本次可领取金额为 ¥{props.availableAmount?.toFixed(2)}
        </Callout>

        {/* 金额输入字段 */}
        <FormControl>
          <Label className="text-sm font-medium">领取金额（元）</Label>
          <Input
            type="number"
            value={props.withdrawAmount?.toString() ?? ''}
            placeholder="请输入领取金额"
            onChange={(e) => {
              const newAmount = parseFloat(e.target.value) || 0;
              window.dispatchEvent(new CustomEvent('openui-action', {
                detail: {
                  type: 'update_props',
                  props: { withdrawAmount: newAmount }
                }
              }));
            }}
          />
        </FormControl>

        {/* 显示剩余金额 */}
        {props.withdrawAmount && props.availableAmount && (
          <FormControl>
            <Label className="text-sm font-medium">领取后剩余</Label>
            <Input type="number" value={(props.availableAmount - props.withdrawAmount).toString()} onChange={(e) => {
              const remaining = parseFloat(e.target.value) || 0;
              window.dispatchEvent(new CustomEvent('openui-action', {
                detail: { type: 'update_props', props: { withdrawAmount: props.availableAmount - remaining } }
              }));
            }} />
          </FormControl>
        )}

        {/* 快捷选项按钮 */}
        <Button
          variant="primary"
          onClick={() => {
            const formData = { withdrawAmount: props.availableAmount, availableAmount: props.availableAmount, remainingAmount: 0 };
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'continue_conversation', message: `当前节点amount-confirmation已完成，用户选择全额领取 ${props.availableAmount}。请生成下一个节点bank-account-selection组件`, formData }
            }));
          }}
        >
          全额领取 ¥{props.availableAmount?.toFixed(2)}
        </Button>

        <Button variant="secondary" onClick={() => {}}>
          部分领取
        </Button>

        <Button variant="outline" onClick={() => {
          window.dispatchEvent(new CustomEvent('openui-action', {
            detail: { type: 'continue_conversation', message: '当前节点amount-confirmation已取消，用户选择重新开始。请生成welcome-policy-query组件' }
          }));
        }}>
          重新选择
        </Button>
      </Card>
    );
  }
});

// ========== 节点3: 收款账户选择 (bank-account-selection) ==========

const BankAccountSelectionDef = defineComponent({
  name: 'BankAccountSelection',
  props: DividendApplicationSchemas['bank-account-selection'],
  description: '收款账户选择组件，选择银行卡收款或万能账户',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        {/* 提示消息 */}
        <Callout title="提示" type="info">
          请选择收款方式
        </Callout>

        {/* 领取方式选择 */}
        <FormControl>
          <Label className="text-sm font-medium">领取方式</Label>
          <RadioGroup
            value={props.withdrawMethod ?? 'bankCard'}
            options={[
              { label: '银行卡收款', value: 'bankCard' },
              { label: '万能账户', value: 'universalAccount' },
            ]}
          />
        </FormControl>

        {/* 银行卡选择（条件显示） */}
        {props.withdrawMethod === 'bankCard' && (
          <>
            {/* 已有银行卡列表 */}
            {props.bankCards?.map((card, index) => (
              <Fragment key={index}>
                <FormControl>
                  <Label className="text-sm font-medium">银行名称</Label>
                  <Input value={card.bankName ?? ''} onChange={(e) => {
                    const updatedCards = [...(props.bankCards || [])];
                    updatedCards[index] = { ...updatedCards[index], bankName: e.target.value };
                    window.dispatchEvent(new CustomEvent('openui-action', {
                      detail: { type: 'update_props', props: { bankCards: updatedCards } }
                    }));
                  }} />
                </FormControl>

                <FormControl>
                  <Label className="text-sm font-medium">卡号</Label>
                  <Input value={card.cardNumberMasked ?? ''} onChange={(e) => {
                    const updatedCards = [...(props.bankCards || [])];
                    updatedCards[index] = { ...updatedCards[index], cardNumberMasked: e.target.value };
                    window.dispatchEvent(new CustomEvent('openui-action', {
                      detail: { type: 'update_props', props: { bankCards: updatedCards } }
                    }));
                  }} />
                </FormControl>

                <FormControl>
                  <Label className="text-sm font-medium">户名</Label>
                  <Input value={card.accountName ?? ''} onChange={(e) => {
                    const updatedCards = [...(props.bankCards || [])];
                    updatedCards[index] = { ...updatedCards[index], accountName: e.target.value };
                    window.dispatchEvent(new CustomEvent('openui-action', {
                      detail: { type: 'update_props', props: { bankCards: updatedCards } }
                    }));
                  }} />
                </FormControl>

                <Button
                  variant="primary"
                  onClick={() => {
                    const formData = { selectedBankCard: card, withdrawMethod: 'bankCard' };
                    window.dispatchEvent(new CustomEvent('openui-action', {
                      detail: { type: 'continue_conversation', message: `当前节点bank-account-selection已完成，用户选择使用银行卡 ${card.bankName} ${card.cardNumberMasked}。请生成下一个节点information-confirmation组件`, formData }
                    }));
                  }}
                >
                  使用这张卡
                </Button>
              </Fragment>
            ))}

            {/* 添加新卡选项 */}
            <Button variant="secondary" onClick={() => {}}>
              添加新卡
            </Button>
          </>
        )}

        {/* 万能账户直接跳转 */}
        {props.withdrawMethod === 'universalAccount' && (
          <Button
            variant="primary"
            onClick={() => {
              window.dispatchEvent(new CustomEvent('openui-action', {
                detail: { type: 'continue_conversation', message: '当前节点bank-account-selection已完成，用户选择使用万能账户。请生成下一个节点information-confirmation组件', formData: { withdrawMethod: 'universalAccount' } }
              }));
            }}
          >
            确认使用万能账户
          </Button>
        )}
      </Card>
    );
  }
});

// ========== 节点4: 信息确认 (information-confirmation) ==========

const InformationConfirmationDef = defineComponent({
  name: 'InformationConfirmation',
  props: DividendApplicationSchemas['information-confirmation'],
  description: '信息确认组件，汇总展示申请信息，用户确认无误',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        {/* 领取信息确认单 */}
        <Callout title="信息确认">
          请核对以下领取信息
        </Callout>

        <FormControl>
          <Label className="text-sm font-medium">保单号</Label>
          <Input value={props.policyNo ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { policyNo: e.target.value } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">领取金额</Label>
          <Input type="number" value={props.withdrawAmount?.toString() ?? ''} onChange={(e) => {
            const newAmount = parseFloat(e.target.value) || 0;
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { withdrawAmount: newAmount } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">领取方式</Label>
          <Input value={props.withdrawMethod ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { withdrawMethod: e.target.value } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">收款账户</Label>
          <Input value={`${props.bankName ?? ''} ${props.cardNumberMasked ?? ''}`} onChange={(e) => {
            const parts = e.target.value.split(' ');
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { bankName: parts[0] ?? '', cardNumberMasked: parts.slice(1).join(' ') ?? '' } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">户名</Label>
          <Input value={props.accountName ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { accountName: e.target.value } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">预计到账</Label>
          <Input value={props.estimatedArrival ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { estimatedArrival: e.target.value } }
            }));
          }} />
        </FormControl>

        {/* 快捷选项按钮 */}
        <Button
          variant="primary"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'continue_conversation', message: '当前节点information-confirmation已完成，用户确认信息无误。请生成下一个节点identity-verification组件' }
            }));
          }}
        >
          ✅ 信息无误，提交申请
        </Button>

        <Button variant="secondary" onClick={() => {
          window.dispatchEvent(new CustomEvent('openui-action', {
            detail: { type: 'continue_conversation', message: '用户需要修改金额，请生成amount-confirmation组件' }
          }));
        }}>
          修改金额
        </Button>

        <Button variant="secondary" onClick={() => {
          window.dispatchEvent(new CustomEvent('openui-action', {
            detail: { type: 'continue_conversation', message: '用户需要修改银行卡，请生成bank-account-selection组件' }
          }));
        }}>
          修改银行卡
        </Button>
      </Card>
    );
  }
});

// ========== 节点5: 身份验证 (identity-verification) ==========

const IdentityVerificationDef = defineComponent({
  name: 'IdentityVerification',
  props: DividendApplicationSchemas['identity-verification'],
  description: '身份验证组件，支持短信验证、人脸识别或密码验证',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        {/* 提示消息 */}
        <Callout title="安全提示" type="warning">
          为了保障您的资金安全，需要进行身份验证。请选择验证方式
        </Callout>

        {/* 验证方式选择 */}
        <FormControl>
          <Label className="text-sm font-medium">验证方式</Label>
          <RadioGroup
            value={props.verifyMethod ?? 'sms'}
            options={[
              { label: '短信验证', value: 'sms' },
              { label: '人脸识别', value: 'face' },
              { label: '密码验证', value: 'password' },
            ]}
          />
        </FormControl>

        {/* 短信验证（条件显示） */}
        {props.verifyMethod === 'sms' && (
          <>
            <FormControl>
              <Label className="text-sm font-medium">手机号</Label>
              <Input value={props.phoneMasked ?? ''} onChange={(e) => {
                window.dispatchEvent(new CustomEvent('openui-action', {
                  detail: { type: 'update_props', props: { phoneMasked: e.target.value } }
                }));
              }} />
            </FormControl>

            <FormControl>
              <Label className="text-sm font-medium">验证码</Label>
              <Input
                value={props.verifyCode ?? ''}
                maxLength={6}
                placeholder="请输入6位验证码"
                onChange={(e) => {
                  window.dispatchEvent(new CustomEvent('openui-action', {
                    detail: {
                      type: 'update_props',
                      props: { verifyCode: e.target.value }
                    }
                  }));
                }}
              />
            </FormControl>

            <Button variant="secondary" onClick={() => {}}>
              发送验证码
            </Button>

            {props.smsCountdown && (
              <Callout title="提示" type="info">
                重新发送 ({props.smsCountdown}s)
              </Callout>
            )}
          </>
        )}

        {/* 人脸识别（条件显示） */}
        {props.verifyMethod === 'face' && (
          <Callout title="人脸识别" type="info">
            正在启动人脸识别，请将面部对准摄像头...
          </Callout>
        )}

        {/* 密码验证（条件显示） */}
        {props.verifyMethod === 'password' && (
          <FormControl>
            <Label className="text-sm font-medium">密码</Label>
            <Input
              type="password"
              value={props.verifyCode ?? ''}
              placeholder="请输入您的账户密码"
              onChange={(e) => {
                window.dispatchEvent(new CustomEvent('openui-action', {
                  detail: {
                    type: 'update_props',
                    props: { verifyCode: e.target.value }
                  }
                }));
              }}
            />
          </FormControl>
        )}

        {/* 验证按钮 */}
        <Button
          variant="primary"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'continue_conversation', message: '当前节点identity-verification已完成，用户验证通过。请生成下一个节点application-result组件', formData: { verifyMethod: props.verifyMethod } }
            }));
          }}
        >
          验证并提交
        </Button>
      </Card>
    );
  }
});

// ========== 节点6: 申请结果 (application-result) ==========

const ApplicationResultDef = defineComponent({
  name: 'ApplicationResult',
  props: DividendApplicationSchemas['application-result'],
  description: '申请结果组件，展示申请成功信息和申请编号',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        {/* 申请成功状态 */}
        <Callout title="申请成功" type="success">
          🎉 申请成功！您的红利领取申请已提交。
        </Callout>

        {/* 申请详情 */}
        <FormControl>
          <Label className="text-sm font-medium">领取金额</Label>
          <Input type="number" value={props.withdrawAmount?.toString() ?? ''} onChange={(e) => {
            const newAmount = parseFloat(e.target.value) || 0;
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { withdrawAmount: newAmount } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">预计到账</Label>
          <Input value={props.estimatedArrival ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { estimatedArrival: e.target.value } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">收款账户</Label>
          <Input value={`${props.bankName ?? ''} ${props.cardNumberMasked ?? ''}`} onChange={(e) => {
            const parts = e.target.value.split(' ');
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { bankName: parts[0] ?? '', cardNumberMasked: parts.slice(1).join(' ') ?? '' } }
            }));
          }} />
        </FormControl>

        <FormControl>
          <Label className="text-sm font-medium">申请编号</Label>
          <Input value={props.applicationNo ?? ''} onChange={(e) => {
            window.dispatchEvent(new CustomEvent('openui-action', {
              detail: { type: 'update_props', props: { applicationNo: e.target.value } }
            }));
          }} />
        </FormControl>

        {/* 快捷选项按钮 */}
        <Button variant="primary" onClick={() => {}}>
          查看申请记录
        </Button>

        <Button variant="secondary" onClick={() => {}}>
          返回首页
        </Button>

        <Button variant="outline" onClick={() => {
          window.dispatchEvent(new CustomEvent('openui-action', {
            detail: { type: 'continue_conversation', message: '用户选择继续办理，请重新生成welcome-policy-query组件' }
          }));
        }}>
          继续办理
        </Button>
      </Card>
    );
  }
});

// ========== Root: Card容器组件 ==========

const CardContainerDef = defineComponent({
  name: 'Card',
  description: 'Root card container for chat responses. Wraps children in a styled card.',
  props: z.object({
    children: z.array(z.any()),
  }),
  component: ({ props, renderNode }) => (
    <>{renderNode(props.children)}</>
  ),
});

// ========== Library 汇总导出 ==========

export const DividendApplicationLibrary = createLibrary({
  root: 'Card',
  components: [
    CardContainerDef,
    WelcomePolicyQueryDef,
    AmountConfirmationDef,
    BankAccountSelectionDef,
    InformationConfirmationDef,
    IdentityVerificationDef,
    ApplicationResultDef,
  ]
});