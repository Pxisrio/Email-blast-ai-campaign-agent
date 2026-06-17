# Email-blast 使用与交付说明

完整中文使用文档见仓库外交付文件：

```text
outputs/EMAIL_BLAST_中文使用与交付说明.md
```

本仓库内与 Flatkey 活动相关的文件：

```text
data/campaigns/flatkey-us/README.md
data/campaigns/flatkey-us/email.html
data/campaigns/flatkey-us/email.txt
data/campaigns/flatkey-us/recipients.example.csv
```

核心流程：

1. 从 GitHub 下载 `feature/gmail-tracking-dashboard` 分支。
2. 复制 `env_init` 为 `.env`。
3. 使用 Docker Compose 启动服务。
4. 在后台配置 Gmail SMTP relay。
5. 先测试 SMTP 和 IMAP。
6. 导入收件人 CSV。
7. 创建 Flatkey 邮件模板和 campaign。
8. 开启 open/click tracking。
9. 按 `America/New_York` 美东早上发送。
10. Flatkey 注册/登录页调用 `/conversion` 回传登录/注册转化。
