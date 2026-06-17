# Email Blast AI Campaign Agent 使用说明

这是一个基于 BillionMail / Email-blast 改造的邮件自动化系统，用来完成：

- 使用养好的 Gmail 账号自动发邮件
- 按 `first_name` 自动个性化邮件正文
- 默认按美国东部时间 `America/New_York` 发送
- 自动开启 open tracking
- 自动开启 click tracking
- 查看 open rate 和 click through rate
- 支持点击后的登录 / 注册转化回传
- 新增一页式 `AI Campaign Agent` 页面，减少人工操作

## 1. 下载代码

```bash
git clone https://github.com/Pxisrio/Email-blast-ai-campaign-agent.git
cd Email-blast-ai-campaign-agent
```

## 2. 启动系统

先安装：

- Docker Desktop
- Docker Compose
- Git

然后执行：

```bash
cp env_init .env
docker compose up -d
```

Windows PowerShell 用：

```powershell
Copy-Item env_init .env
docker compose up -d
```

打开后台：

```text
http://localhost
```

默认账号：

```text
billion / billion
```

## 3. 配置 Gmail 发信账号

进入后台后，先配置养好的 Gmail。

SMTP：

```text
Host: smtp.gmail.com
Port: 587
Username: 你的 Gmail 地址
Password: Google App Password
```

IMAP：

```text
Host: imap.gmail.com
Port: 993
Username: 你的 Gmail 地址
Password: Google App Password
```

注意：不要用 Gmail 登录密码，要用 Google App Password。

正式发送前先测试：

```text
1. SMTP 是否能发信
2. IMAP 是否能连接
3. 先给自己发一封测试邮件
```

## 4. 使用 AI Campaign Agent 页面

登录后台后，打开左侧菜单：

```text
AI Campaign
```

页面里只需要填这些：

```text
Campaign name：活动名称
Sender Gmail：发件 Gmail
Send time：发送时间
Subject：邮件标题
Email body：邮件正文
CTA link：邮件里的目标链接
Recipients CSV：收件人 CSV
```

默认时区是：

```text
America/New_York
```

## 5. 收件人 CSV 格式

CSV 至少包含：

```csv
email,first_name
alex@example.com,Alex
sam@example.com,Sam
lee@example.com,
```

系统会自动把正文里的：

```text
Hi {{first_name}},
```

替换成：

```text
Hi Alex,
Hi Sam,
Hi there,
```

如果 `first_name` 为空，默认用：

```text
there
```

## 6. 创建 Flatkey 邮件活动

邮件标题：

```text
Cut your AI token bill by 40%
```

邮件正文里可以使用：

```text
Hi {{first_name}},
```

CTA 链接：

```text
https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us
```

建议发送时间：

```text
08:00-10:00 America/New_York
```

## 7. 发送前自测

在 `AI Campaign` 页面点击：

```text
Run preflight
```

系统会检查：

```text
Gmail sender 是否填写
Subject 是否填写
CTA link 是否是 http/https
CSV 是否能解析出收件人
first_name 是否可个性化
open tracking 是否开启
click tracking 是否开启
时区是否是 America/New_York
```

全部通过后，再确认发送。

点击：

```text
Create scheduled campaign
```

系统会自动完成：

```text
1. 创建联系人组
2. 把 email,first_name CSV 转成系统联系人格式并导入
3. 创建邮件模板
4. 把 {{first_name}} 转成系统可发送的个性化变量
5. 创建定时发送任务
6. 默认开启 open tracking 和 click tracking
```

建议发送顺序：

```text
1. 先发给自己
2. 再发内部测试
3. 再小批量 pilot
4. 最后正式发送
```

## 8. 查看效果数据

发送后重点看：

```text
发送数
成功数
失败数
打开数
open rate
点击数
click through rate / CTR
click-to-open rate
```

这些数据来自邮件系统的 open tracking 和 click tracking。

## 9. 登录 / 注册转化追踪

邮件系统自己只能知道：

```text
谁打开了邮件
谁点击了链接
```

如果要知道用户点击后有没有登录、注册，需要目标网站配合回传。

用户点击邮件链接后，系统会追加：

```text
bm_campaign_id
bm_message_id
bm_recipient_hash
```

目标网站在注册成功后调用：

```bash
curl -X POST "https://你的Email系统域名/conversion" \
  -d "event_type=register" \
  -d "bm_campaign_id=123" \
  -d "bm_message_id=abc123" \
  -d "bm_recipient_hash=xxxx"
```

登录成功后调用：

```bash
curl -X POST "https://你的Email系统域名/conversion" \
  -d "event_type=login" \
  -d "bm_campaign_id=123" \
  -d "bm_message_id=abc123" \
  -d "bm_recipient_hash=xxxx"
```

## 10. 发布前检查

正式发送前确认：

```text
[ ] Gmail SMTP 测试通过
[ ] Gmail IMAP 测试通过
[ ] 已给自己发测试邮件
[ ] CSV 包含 email 和 first_name
[ ] first_name 个性化正常
[ ] CTA 链接能打开
[ ] open tracking 已开启
[ ] click tracking 已开启
[ ] 发送时间是美国东部时间早上
[ ] 收件人已去重
[ ] 已排除退订和黑名单
```

## 11. 当前版本说明

当前 `AI Campaign Agent` 是第一版一页式自动化入口。

它已经完成：

```text
一页式 Campaign 配置
CSV 解析
first_name 自动替换
first_name 为空时兜底 there
发送前 preflight 检查
open/click tracking 默认开启
自动创建联系人组
自动导入联系人
自动创建邮件模板
自动创建定时发送任务
指标展示入口
```

后续可以继续接入：

```text
自动选择健康 Gmail 账号
自动生成发送后报告
```
