# Email Blast AI Campaign Agent 使用说明

这个项目是在 Email-blast / BillionMail 基础上加的一页式邮件活动工具。目标是：人只填发送时间、邮件内容、收件人，系统自动完成 Gmail 发信、`first_name` 个性化、open tracking、click tracking 和测试检查。

## 1. 下载和启动

```bash
git clone https://github.com/Pxisrio/Email-blast-ai-campaign-agent.git
cd Email-blast-ai-campaign-agent
cp env_init .env
docker compose up -d
```

Windows PowerShell:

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

## 2. 先配置 Gmail

进入后台的 SMTP / 发信账号页面，添加养好的 Gmail。

```text
SMTP: smtp.gmail.com:587
IMAP: imap.gmail.com:993
Username: Gmail 地址
Password: Google App Password
```

注意：密码不是 Gmail 登录密码，要用 Google App Password。

## 3. 使用 AI Campaign

打开左侧菜单：

```text
AI Campaign
```

页面里填写：

```text
Campaign name: 活动名称
Send time: 发送时间，默认按 America/New_York 理解
Subject: 邮件标题
Email body: 邮件正文
CTA link: 邮件里的链接
Recipients CSV: 收件人列表
Test email: 先发给自己的测试邮箱
```

Sender Gmail 可以不用手动填，点 `Auto select`，系统会从已配置的 Gmail 账号池里自动选择一个 active 且有账号密码的 Gmail。

## 4. 收件人 CSV 格式

```csv
email,first_name
alex@example.com,Alex
sam@example.com,Sam
lee@example.com,
```

正文里写：

```text
Hi {{first_name}},
```

系统会自动替换成对应名字；如果 `first_name` 为空，默认用 `there`。

## 5. 正式发送前必须做

在 AI Campaign 页面按顺序操作：

```text
1. Auto select：自动选择 Gmail
2. Test SMTP / IMAP：测试 Gmail 收发连通性
3. Send real test：先给自己发一封真实测试邮件
4. Run preflight：检查标题、链接、CSV、open/click tracking、时区
5. Create scheduled campaign：创建正式定时活动
```

`Create scheduled campaign` 只有在 SMTP/IMAP 测试和真实测试邮件都通过后才允许创建。

## 6. Flatkey 示例内容

标题：

```text
Cut your AI token bill by 40%
```

链接：

```text
https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us
```

发送时间建议：

```text
08:00-10:00 America/New_York
```

## 7. 数据怎么看

邮件系统可以统计：

```text
open rate
click through rate / CTR
click-to-open rate
发送成功 / 失败
```

点击后的登录、注册转化需要目标网站配合回传 `/conversion`，邮件系统本身只能知道打开和点击。

## 8. 发布前检查

```text
[ ] Gmail SMTP 测试通过
[ ] Gmail IMAP 测试通过
[ ] 已给自己发真实测试邮件
[ ] CSV 包含 email 和 first_name
[ ] first_name 个性化正常
[ ] CTA 链接正确
[ ] open tracking 已开启
[ ] click tracking 已开启
[ ] 发送时间是美国时间早上
```
