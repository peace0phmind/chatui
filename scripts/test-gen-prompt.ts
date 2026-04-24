import { generatePrompt } from '@openuidev/lang-core';
import { openuiChatLibrary } from '@openuidev/react-ui';

const prompt = generatePrompt(openuiChatLibrary, {
  toolCalls: false,
  bindings: false,
  editMode: false,
  inlineMode: true,
  examples: [
    'field1 = Field("姓名", TextInput("name", "", "请输入姓名"))',
    'field2 = Field("身份证号", TextInput("idNumber", "", "请输入身份证号"))',
    'submitBtn = ButtonGroup([Button("下一步", "primary")])',
    'form = Form("身份验证", submitBtn, [field1, field2])',
    'root = Card([form])',
  ]
});

console.log(prompt);