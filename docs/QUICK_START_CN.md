# Email-blast 快速使用说明

适用仓库：

```text
https://github.com/Pxisrio/Email-blast/tree/feature/gmail-tracking-dashboard
```

这份文档只讲怎么用这个系统完成当前任务：用 Gmail 自动发 Flatkey 邮件，按美国时间发送，并统计 open rate、click rate，以及点击后的登录/注册转化。

## 1. 下载代码

```bash
git clone -b feature/gmail-tracking-dashboard https://github.com/Pxisrio/Email-blast.git
cd Email-blast
```

如果已经下载过：

```bash
git checkout feature/gmail-tracking-dashboard
git pull
```

## 2. 启动系统

先安装 Docker Desktop，然后在仓库根目录执行：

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

本分支默认使用美国东部时间：

```text
America/New_York
```

## 3. 配置 Gmail

进入后台，找到 SMTP / Relay 配置，填写 Gmail：

```text
SMTP: smtp.gmail.com:587
IMAP: imap.gmail.com:993
账号：指定 Gmail 地址
密码：Google App Password
```

注意：不要用 Gmail 登录密码，要用 Google App Password。

正式发送前先做测试：

```text
1. 测试 SMTP 是否能发信
2. 测试 IMAP 是否能连接
3. 先给自己发一封测试邮件
```

测试通过后再发正式活动，不要一开始就大规模发送。

## 4. 准备收件人列表

CSV 至少包含：

```csv
email,first_name
alex@example.com,Alex
sam@example.com,Sam
```

示例文件：

```text
data/campaigns/flatkey-us/recipients.example.csv
```

导入前先处理：

```text
去重
删除无效邮箱
删除退订用户
删除黑名单用户
```

## 5. 创建 Flatkey 邮件活动

邮件标题：

```text
Cut your AI token bill by 40%
```

邮件模板：

```text
data/campaigns/flatkey-us/email.html
```

纯文本版本：

```text
data/campaigns/flatkey-us/email.txt
```

邮件里的 `here` 链接已经指向：

```text
https://flatkey.ai/keys?utm_source=newsletter&utm_medium=email&utm_campaign=us
```

后台操作顺序：

```text
1. 导入收件人 CSV
2. 新建邮件模板，复制 email.html 内容
3. 标题填写 Cut your AI token bill by 40%
4. 新建 Campaign / Task
5. 选择 Gmail 发信账号
6. 开启 open tracking
7. 开启 click tracking
8. 设置美国东部时间早上发送
```

推荐发送时间：

```text
08:00-10:00 America/New_York
```

建议发送顺序：

```text
先发自己
再发内部测试
再小批量 pilot
最后正式发送
```

## 6. 查看 open rate 和 click rate

只要活动里开启：

```text
open tracking
click tracking
```

系统会自动统计：

```text
open rate = 打开人数 / 送达人数
click rate 或 CTR = 点击人数 / 送达人数
click-to-open rate = 点击人数 / 打开人数
```

这些指标在邮件系统后台看。

## 7. 追踪点击后的登录和注册

邮件系统能直接知道：

```text
谁打开了邮件
谁点击了邮件链接
```

但用户点击后有没有登录、有没有注册，需要 Flatkey 网站配合回传。

这个分支已经在邮件链接跳转时追加参数：

```text
bm_campaign_id
bm_message_id
bm_recipient_hash
```

Flatkey 网站需要在登录/注册成功后调用 Email-blast：

```bash
curl -X POST "https://你的Email-blast域名/conversion" \
  -d "event_type=register" \
  -d "bm_campaign_id=123" \
  -d "bm_message_id=abc123" \
  -d "bm_recipient_hash=xxxx"
```

登录成功时：

```bash
curl -X POST "https://你的Email-blast域名/conversion" \
  -d "event_type=login" \
  -d "bm_campaign_id=123" \
  -d "bm_message_id=abc123" \
  -d "bm_recipient_hash=xxxx"
```

这样才能统计：

```text
点击后的注册数
点击后的登录数
注册转化率
登录转化率
```

## 8. 发布前检查

正式发送前检查：

```text
[ ] Gmail SMTP 测试通过
[ ] Gmail IMAP 测试通过
[ ] 测试邮件已收到
[ ] first_name 显示正常
[ ] here 链接能打开
[ ] open tracking 已开启
[ ] click tracking 已开启
[ ] 时区是 America/New_York
[ ] 发送时间是美国早上
[ ] 收件人 CSV 已去重
[ ] 已排除退订和黑名单
[ ] 如果要看登录/注册，Flatkey 网站已接 /conversion
```

## 9. 这个系统对应的任务

```text
Gmail 自动发邮件：通过 SMTP 完成
Gmail 连通性自测：通过 SMTP / IMAP 测试完成
美国时间发送和统计：默认 America/New_York
open rate：通过 open tracking 完成
click rate / CTR：通过 click tracking 完成
点击后登录/注册：通过 /conversion 回传完成
```

还需要人工提供：

```text
真实收件人 CSV
指定 Gmail 账号
Gmail Google App Password
正式发送时间
对外可访问的 Email-blast 域名
Flatkey 网站 conversion 回传接入
```
