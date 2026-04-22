# 验证规则参考

> 包含完整的验证算法和规则细节，可直接用于实现

---

## 身份证验证算法

### 验证要求

**18位中国身份证格式验证**:
- 格式验证：18位数字，最后一位可以是 X（大小写均可）
- 地区码验证：前6位必须是有效地区码
- 出生日期验证：第7-14位必须是有效日期
- 校验码验证：根据前17位计算校验码，必须匹配第18位

### 身份证结构

**18位身份证号结构**: `RRRRRRYYYYMMDDSSSC`

- `RRRRRR`（6位）：地区码
- `YYYYMMDD`（8位）：出生日期（YYYY年MM月DD日）
- `SSS`（3位）：顺序码（奇数=男，偶数=女）
- `C`（1位）：校验码（0-9或X）

### 格式验证

**正则表达式验证**:

```
/^\\d{17}[\\dXx]$/
```

**验证逻辑**:
- 前17位必须是数字
- 第18位可以是数字或字母 X（大小写均可）

### 地区码验证

**地区码对照表**（常见省份）:

| 地区码前2位 | 省份名称 |
|-----------|---------|
| 11 | 北京市 |
| 12 | 天津市 |
| 13 | 河北省 |
| 14 | 山西省 |
| 15 | 内蒙古自治区 |
| 21 | 辽宁省 |
| 22 | 吉林省 |
| 23 | 黑龙江省 |
| 31 | 上海市 |
| 32 | 江苏省 |
| 33 | 浙江省 |
| 34 | 安徽省 |
| 35 | 福建省 |
| 36 | 江西省 |
| 37 | 山东省 |
| 41 | 河南省 |
| 42 | 湖北省 |
| 43 | 湖南省 |
| 44 | 广东省 |
| 45 | 广西壮族自治区 |
| 46 | 海南省 |
| 50 | 重庆市 |
| 51 | 四川省 |
| 52 | 贵州省 |
| 53 | 云南省 |
| 54 | 西藏自治区 |
| 61 | 陕西省 |
| 62 | 甘肃省 |
| 63 | 青海省 |
| 64 | 宁夏回族自治区 |
| 65 | 新疆维吾尔自治区 |

**验证逻辑**:
- 提取身份证号前6位
- 检查前2位是否在上述列表中
- 更详细的地区码对照表见国家统计局数据

### 出生日期验证

**提取出生日期**:

从身份证号第7-14位提取：

- 第7-10位：年份（YYYY）
- 第11-12位：月份（MM）
- 第13-14位：日期（DD）

**日期有效性验证**:
- 年份范围：1900-当前年份
- 月份范围：01-12
- 日期范围：01-31（根据月份判断）

**验证逻辑**:

```javascript
function validateBirthDate(idNumber) {
  const yearStr = idNumber.substring(6, 10);
  const monthStr = idNumber.substring(10, 12);
  const dayStr = idNumber.substring(12, 14);

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  // 年份验证
  if (year < 1900 || year > new Date().getFullYear()) {
    return { valid: false, error: "年份无效" };
  }

  // 月份验证
  if (month < 1 || month > 12) {
    return { valid: false, error: "月份无效" };
  }

  // 日期验证
  const maxDays = getMaxDaysInMonth(year, month);
  if (day < 1 || day > maxDays) {
    return { valid: false, error: "日期无效" };
  }

  // 创建日期对象验证
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day) {
    return { valid: false, error: "日期无效" };
  }

  return { valid: true, birthDate: date };
}

function getMaxDaysInMonth(year, month) {
  if (month === 2) {
    // 判断闰年
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
  }
  if ([4, 6, 9, 11].includes(month)) {
    return 30;
  }
  return 31;
}
```

### 校验码计算算法

**校验码权重因子**:

| 位置 | 权重因子 |
|-----|---------|
| 1 | 7 |
| 2 | 9 |
| 3 | 10 |
| 4 | 5 |
| 5 | 8 |
| 6 | 4 |
| 7 | 2 |
| 8 | 1 |
| 9 | 6 |
| 10 | 3 |
| 11 | 7 |
| 12 | 9 |
| 13 | 10 |
| 14 | 5 |
| 15 | 8 |
| 16 | 4 |
| 17 | 2 |

**校验码对照表**:

| 余数 | 校验码 |
|-----|--------|
| 0 | 1 |
| 1 | 0 |
| 2 | X |
| 3 | 9 |
| 4 | 8 |
| 5 | 7 |
| 6 | 6 |
| 7 | 5 |
| 8 | 4 |
| 9 | 3 |
| 10 | 2 |

**计算步骤**:

1. 提取前17位数字
2. 每位数字乘以对应的权重因子
3. 求和得到总和
4. 总和除以11，得到余数
5. 根据余数查表得到校验码

**计算算法实现**:

```javascript
function calculateChecksum(base17) {
  // 权重因子
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];

  // 校验码对照表
  const checksumMap = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];

  // 计算加权和
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += parseInt(base17.charAt(i), 10) * weights[i];
  }

  // 取模得到余数
  const remainder = sum % 11;

  // 返回校验码
  return checksumMap[remainder];
}
```

### 完整验证算法

**完整验证函数**:

```javascript
function isValidChineseIdNumber(idNumber) {
  // 1. 格式验证
  const regex = /^\\d{17}[\\dXx]$/;
  if (!regex.test(idNumber)) {
    return { valid: false, error: "身份证号格式不正确" };
  }

  // 2. 地区码验证
  const regionCode = idNumber.substring(0, 6);
  if (!isValidRegionCode(regionCode)) {
    return { valid: false, error: "地区码无效" };
  }

  // 3. 出生日期验证
  const birthDateResult = validateBirthDate(idNumber);
  if (!birthDateResult.valid) {
    return { valid: false, error: birthDateResult.error };
  }

  // 4. 校验码验证
  const base17 = idNumber.substring(0, 17);
  const expectedChecksum = calculateChecksum(base17);
  const actualChecksum = idNumber.charAt(17).toUpperCase();

  if (expectedChecksum !== actualChecksum) {
    return { valid: false, error: "校验码不匹配" };
  }

  return { valid: true, birthDate: birthDateResult.birthDate };
}

function isValidRegionCode(regionCode) {
  // 常见省份前2位地区码
  const validPrefixes = ['11', '12', '13', '14', '15', '21', '22', '23',
                         '31', '32', '33', '34', '35', '36', '37',
                         '41', '42', '43', '44', '45', '46',
                         '50', '51', '52', '53', '54',
                         '61', '62', '63', '64', '65'];

  return validPrefixes.some(prefix => regionCode.startsWith(prefix));
}
```

---

## 手机号验证规则

### 验证要求

**中国大陆手机号验证**:
- 11位数字
- 第1位必须是 1
- 第2位必须是 3-9

### 正则表达式

```
/^1[3-9]\\d{9}$/
```

### 验证示例

| 手机号 | 是否有效 | 原因 |
|-------|---------|------|
| 13800138000 | ✅ 有效 | 符合格式 |
| 12800138000 | ❌ 无效 | 第2位为2（不在3-9范围） |
| 1380013800 | ❌ 无效 | 只有10位 |
| 138001380001 | ❌ 无效 | 有12位 |

---

## 省市区联动验证

### 三级联动规则

**联动逻辑**:
- 省份选择后，过滤城市列表（只显示该省份的城市）
- 城市选择后，过滤区县列表（只显示该城市的区县）
- 提交时验证三级联动完整性

### 联动验证算法

**验证省份包含城市**:

```javascript
function validateProvinceCity(province, city, locationData) {
  // 检查省份是否存在
  if (!locationData.provinces.includes(province)) {
    return { valid: false, error: "省份不存在" };
  }

  // 检查城市是否属于该省份
  const cities = locationData.citiesByProvince[province];
  if (!cities || !cities.includes(city)) {
    return { valid: false, error: "城市不属于该省份" };
  }

  return { valid: true };
}
```

**验证城市包含区县**:

```javascript
function validateCityDistrict(city, district, locationData) {
  // 检查区县是否属于该城市
  const districts = locationData.districtsByCity[city];
  if (!districts || !districts.includes(district)) {
    return { valid: false, error: "区县不属于该城市" };
  }

  return { valid: true };
}
```

**完整联动验证**:

```javascript
function validateAddressLinkage(province, city, district, locationData) {
  // 1. 验证省份包含城市
  const provinceCityResult = validateProvinceCity(province, city, locationData);
  if (!provinceCityResult.valid) {
    return provinceCityResult;
  }

  // 2. 验证城市包含区县
  const cityDistrictResult = validateCityDistrict(city, district, locationData);
  if (!cityDistrictResult.valid) {
    return cityDistrictResult;
  }

  return { valid: true };
}
```

### 地区数据源格式

**JSON格式示例**:

```json
{
  "provinces": [
    { "code": "11", "name": "北京市" },
    { "code": "12", "name": "天津市" }
  ],
  "citiesByProvince": {
    "11": [
      { "code": "1101", "name": "东城区" },
      { "code": "1102", "name": "西城区" }
    ]
  },
  "districtsByCity": {
    "1101": [
      { "code": "110101", "name": "东华门街道" }
    ]
  }
}
```

---

## 文件验证规则

### 文件类型验证

**允许的文件类型**:
- `pdf` - PDF 文档
- `jpg` - JPEG 图片
- `png` - PNG 图片

**文件类型判断方式**:

**方式1：文件扩展名判断**:

```javascript
function isValidFileType(filename) {
  const allowedExtensions = ['pdf', 'jpg', 'png'];
  const extension = filename.split('.').pop().toLowerCase();
  return allowedExtensions.includes(extension);
}
```

**方式2：MIME type判断**:

```javascript
function isValidMimeType(mimetype) {
  const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png'
  ];
  return allowedMimeTypes.includes(mimetype);
}
```

### 文件大小验证

**单个文件大小限制**: 5MB（5 * 1024 * 1024 bytes）

**总文件大小限制**: 50MB（50 * 1024 * 1024 bytes）

**文件大小验证算法**:

```javascript
function validateFileSize(files) {
  const maxSingleSize = 5 * 1024 * 1024; // 5MB
  const maxTotalSize = 50 * 1024 * 1024; // 50MB

  // 验证单个文件大小
  for (const file of files) {
    if (file.size > maxSingleSize) {
      return {
        valid: false,
        error: `文件"${file.name}"超过5MB限制`,
        file: file.name
      };
    }
  }

  // 验证总文件大小
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  if (totalSize > maxTotalSize) {
    return {
      valid: false,
      error: `所有文件总大小超过50MB限制`,
      totalSize: totalSize
    };
  }

  return { valid: true };
}
```

### 文件数量验证

**最少文件数量**: 1个

**最多文件数量**: 10个

**文件数量验证算法**:

```javascript
function validateFileCount(files) {
  const minCount = 1;
  const maxCount = 10;

  if (files.length < minCount) {
    return {
      valid: false,
      error: "请至少上传1个文件"
    };
  }

  if (files.length > maxCount) {
    return {
      valid: false,
      error: "最多上传10个文件"
    };
  }

  return { valid: true };
}
```

---

## AI辅助材料验证

### AI验证必需材料清单

**必需材料列表**:

| 材料名称 | 必需性 | 文件类型建议 |
|---------|--------|------------|
| 身份证复印件 | 必需 | pdf或jpg/png（正反面） |
| 户口本复印件 | 必需 | pdf或jpg/png（首页和个人页） |
| 养老保险缴费证明 | 必需 | pdf |
| 退休证明 | 如有 | pdf或jpg/png |

### AI判断逻辑

**判断方式**:
- AI分析文件内容（OCR识别文本）
- 判断文件内容是否为必需材料
- 判断文件质量是否清晰可读

**判断规则**:

**身份证识别**:
- 检查是否包含"中华人民共和国居民身份证"字样
- 检查是否有姓名、身份证号等信息
- 检查是否包含正反面（两张图片或一页PDF）

**户口本识别**:
- 检查是否包含"居民户口簿"字样
- 检查是否有户主页和个人页信息

**缴费证明识别**:
- 检查是否包含"养老保险"字样
- 检查是否有社保机构印章
- 检查是否包含缴费时间段

**退休证明识别**:
- 检查是否包含"退休证"或"退休证明"字样
- 检查是否有单位印章

### AI验证输出格式

**AI返回内容**:

```json
{
  "materials": [
    {
      "type": "身份证复印件",
      "found": true,
      "quality": "清晰",
      "files": ["身份证.pdf"]
    },
    {
      "type": "户口本复印件",
      "found": true,
      "quality": "清晰",
      "files": ["户口本.jpg"]
    },
    {
      "type": "养老保险缴费证明",
      "found": false,
      "quality": null,
      "files": []
    }
  ],
  "complete": false,
  "missing": ["养老保险缴费证明"],
  "qualityIssues": []
}
```

### AI验证实现建议

**实现方式**:
- 使用OCR服务（如百度OCR、腾讯OCR、阿里OCR）
- 或使用AI视觉模型（如GPT-4 Vision、Claude Vision）
- 或使用专用文档识别服务

**调用时机**:
- 用户上传完成后调用（不要单个文件上传时就调用）
- 调用后返回材料完整性判断

---

## AI特殊审核判断

### 特殊审核AI判断逻辑

**判断内容**:
- 分析申请理由文本内容
- 分析证明文件内容
- 判断是否符合特殊条件

### 申请理由分析

**合理申请理由特征**:
- 提及具体政策依据（如"根据《xxx规定》第xx条"）
- 说明具体特殊情况类别（如"特殊工种"、"职业病"）
- 说明申请依据合理

**不合理申请理由特征**:
- 未提及具体政策
- 缺乏具体特殊情况说明
- 申请依据模糊

### 证明材料分析

**必需证明材料**（根据特殊情况类别）:

| 特殊情况类别 | 必需证明材料 |
|------------|------------|
| 特殊工种 | 特殊工种证明、单位证明函 |
| 职业病 | 职业病诊断证明、医疗证明 |
| 伤残 | 伤残等级证明、医疗证明 |
| 因病提前退休 | 医疗证明、诊断证明 |

### AI判断输出格式

```json
{
  "approved": false,
  "reason": "申请理由未提及具体政策依据，证明材料不充分",
  "missing": ["特殊工种证明", "单位证明函"],
  "suggestions": [
    "建议在申请理由中提及具体政策依据",
    "建议上传特殊工种证明",
    "建议上传单位证明函"
  ]
}
```

---

## 总结

本文件包含完整的验证算法实现代码，可直接用于：
- 身份证验证（18位完整验证算法）
- 手机号验证
- 省市区联动验证
- 文件类型、大小、数量验证
- AI辅助材料验证逻辑
- AI特殊审核判断逻辑

所有算法均为完整实现，无需外部文档支持。