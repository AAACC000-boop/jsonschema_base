/**
 * 用户注册表单Schema
 * @description 包含用户注册所需的基本信息字段
 */
export const userRegistrationSchema = {
  version: 1,
  fields: [
    {
      key: 'username',
      label: '用户名',
      type: 'string',
      required: true,
      placeholder: '请输入用户名',
      validators: {
        minLength: 3,
        maxLength: 20,
      },
    },
    {
      key: 'email',
      label: '邮箱地址',
      type: 'string',
      required: true,
      placeholder: '请输入邮箱地址',
    },
    {
      key: 'age',
      label: '年龄',
      type: 'number',
      required: true,
      placeholder: '请输入年龄',
      validators: {
        min: 1,
        max: 150,
      },
    },
    {
      key: 'gender',
      label: '性别',
      type: 'select',
      required: true,
      options: ['男', '女', '其他'],
    },
    {
      key: 'bio',
      label: '个人简介',
      type: 'textarea',
      required: false,
      placeholder: '请输入个人简介',
      validators: {
        maxLength: 500,
      },
    },
    {
      key: 'agreeTerms',
      label: '同意服务条款',
      type: 'boolean',
      required: true,
    },
  ],
}

/**
 * 产品反馈表单Schema
 * @description 用于收集用户对产品的反馈意见
 */
export const productFeedbackSchema = {
  version: 1,
  fields: [
    {
      key: 'productName',
      label: '产品名称',
      type: 'string',
      required: true,
      placeholder: '请输入产品名称',
    },
    {
      key: 'rating',
      label: '评分',
      type: 'number',
      required: true,
      placeholder: '1-5分',
      validators: {
        min: 1,
        max: 5,
      },
    },
    {
      key: 'category',
      label: '产品类别',
      type: 'select',
      required: true,
      options: ['电子产品', '家居用品', '服装配饰', '食品饮料', '其他'],
    },
    {
      key: 'feedback',
      label: '反馈内容',
      type: 'textarea',
      required: true,
      placeholder: '请详细描述您的使用体验',
      validators: {
        minLength: 10,
        maxLength: 1000,
      },
    },
    {
      key: 'tags',
      label: '标签',
      type: 'array<string>',
      required: false,
      placeholder: '添加标签',
      validators: {
        maxLength: 5,
      },
    },
    {
      key: 'recommend',
      label: '是否推荐',
      type: 'boolean',
      required: true,
    },
  ],
}

/**
 * 订单信息表单Schema
 * @description 用于收集订单相关信息
 */
export const orderInfoSchema = {
  version: 1,
  fields: [
    {
      key: 'orderNumber',
      label: '订单号',
      type: 'string',
      required: true,
      placeholder: '请输入订单号',
    },
    {
      key: 'customerName',
      label: '客户姓名',
      type: 'string',
      required: true,
      placeholder: '请输入客户姓名',
    },
    {
      key: 'phoneNumber',
      label: '联系电话',
      type: 'string',
      required: true,
      placeholder: '请输入联系电话',
      validators: {
        minLength: 11,
        maxLength: 11,
      },
    },
    {
      key: 'address',
      label: '收货地址',
      type: 'textarea',
      required: true,
      placeholder: '请输入详细地址',
    },
    {
      key: 'quantity',
      label: '商品数量',
      type: 'number',
      required: true,
      placeholder: '请输入数量',
      validators: {
        min: 1,
        max: 999,
      },
    },
    {
      key: 'paymentMethod',
      label: '支付方式',
      type: 'select',
      required: true,
      options: ['微信支付', '支付宝', '银行卡', '货到付款'],
    },
    {
      key: 'giftWrap',
      label: '礼品包装',
      type: 'boolean',
      required: false,
    },
  ],
}

/**
 * 活动报名表单Schema
 * @description 用于活动报名信息收集
 */
export const eventRegistrationSchema = {
  version: 1,
  fields: [
    {
      key: 'participantName',
      label: '参与者姓名',
      type: 'string',
      required: true,
      placeholder: '请输入姓名',
    },
    {
      key: 'organization',
      label: '所属机构',
      type: 'string',
      required: false,
      placeholder: '请输入所属机构',
    },
    {
      key: 'email',
      label: '电子邮箱',
      type: 'string',
      required: true,
      placeholder: '请输入邮箱',
    },
    {
      key: 'session',
      label: '参会场次',
      type: 'select',
      required: true,
      options: ['上午场', '下午场', '全天'],
    },
    {
      key: 'dietaryRequirements',
      label: '饮食要求',
      type: 'array<string>',
      required: false,
      placeholder: '如：素食、无麸质等',
    },
    {
      key: 'specialNeeds',
      label: '特殊需求',
      type: 'textarea',
      required: false,
      placeholder: '请描述您的特殊需求',
    },
    {
      key: 'receiveUpdates',
      label: '接收活动更新通知',
      type: 'boolean',
      required: false,
    },
  ],
}

/**
 * 项目任务表单Schema
 * @description 用于项目任务管理
 */
export const projectTaskSchema = {
  version: 1,
  fields: [
    {
      key: 'taskName',
      label: '任务名称',
      type: 'string',
      required: true,
      placeholder: '请输入任务名称',
      validators: {
        minLength: 2,
        maxLength: 100,
      },
    },
    {
      key: 'priority',
      label: '优先级',
      type: 'select',
      required: true,
      options: ['高', '中', '低'],
    },
    {
      key: 'estimatedHours',
      label: '预估工时(小时)',
      type: 'number',
      required: true,
      placeholder: '请输入预估工时',
      validators: {
        min: 0.5,
        max: 1000,
      },
    },
    {
      key: 'assignee',
      label: '负责人',
      type: 'string',
      required: true,
      placeholder: '请输入负责人姓名',
    },
    {
      key: 'description',
      label: '任务描述',
      type: 'textarea',
      required: true,
      placeholder: '请详细描述任务内容',
      validators: {
        minLength: 10,
        maxLength: 2000,
      },
    },
    {
      key: 'tags',
      label: '标签',
      type: 'array<string>',
      required: false,
      placeholder: '添加标签',
      validators: {
        maxLength: 10,
      },
    },
    {
      key: 'completed',
      label: '是否完成',
      type: 'boolean',
      required: false,
    },
  ],
}

export const schemaExamples = {
  userRegistration: userRegistrationSchema,
  productFeedback: productFeedbackSchema,
  orderInfo: orderInfoSchema,
  eventRegistration: eventRegistrationSchema,
  projectTask: projectTaskSchema,
}
