import { defineComponent, createLibrary, Library } from '@openuidev/react-lang';
import { z } from 'zod';
import { PensionApplicationSchemas } from './pension-application-schemas';

// Import OpenUI built-in components
import { Card, Input, FormControl, Label, Select, TextArea, Button, Checkbox } from '@openuidev/react-ui';

// Component definitions using OpenUI built-in components
const IdentityFormDef = defineComponent({
  name: 'IdentityForm',
  props: PensionApplicationSchemas['identity-verification'],
  description: '身份验证表单组件，用于收集用户的姓名、身份证号和联系电话',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>姓名</Label>
          <Input placeholder="请输入姓名" />
        </FormControl>
        <FormControl>
          <Label>身份证号</Label>
          <Input placeholder="请输入身份证号" />
        </FormControl>
        <FormControl>
          <Label>联系电话</Label>
          <Input placeholder="请输入联系电话" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const BasicInfoFormDef = defineComponent({
  name: 'BasicInfoForm',
  props: PensionApplicationSchemas['basic-info'],
  description: '基本信息表单组件，用于收集用户的居住地址信息（省市区街道）',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>居住地址</Label>
          <Input placeholder="请输入居住地址" />
        </FormControl>
        <FormControl>
          <Label>省份</Label>
          <Input placeholder="请输入省份" />
        </FormControl>
        <FormControl>
          <Label>城市</Label>
          <Input placeholder="请输入城市" />
        </FormControl>
        <FormControl>
          <Label>区县</Label>
          <Input placeholder="请输入区县" />
        </FormControl>
        <FormControl>
          <Label>街道</Label>
          <Input placeholder="请输入街道" />
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const FileUploaderDef = defineComponent({
  name: 'FileUploader',
  props: PensionApplicationSchemas['file-upload'],
  description: '文件上传组件，用于上传申请材料（支持pdf、jpg、png格式）',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>申请材料文件列表</Label>
          <Checkbox.Group>
            {/* Options will be populated from data */}
          </Checkbox.Group>
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

const SpecialReviewFormDef = defineComponent({
  name: 'SpecialReviewForm',
  props: PensionApplicationSchemas['special-review'],
  description: '特殊审核表单组件，用于收集申请理由和特殊情况证明',
  component: ({ props, renderNode }) => {
    return (
      <Card>
        <FormControl>
          <Label>申请理由</Label>
          <TextArea placeholder="请输入申请理由" />
        </FormControl>
        <FormControl>
          <Label>特殊情况证明文件</Label>
          <Checkbox.Group>
            {/* Options will be populated from data */}
          </Checkbox.Group>
        </FormControl>
        <Button>下一步</Button>
      </Card>
    );
  }
});

export const PensionApplicationLibrary = createLibrary({
  root: "Card",  // ← 添加root字段
  components: [
    IdentityFormDef,
    BasicInfoFormDef,
    FileUploaderDef,
    SpecialReviewFormDef,
  ]
});
