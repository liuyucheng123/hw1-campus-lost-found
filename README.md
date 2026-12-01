# 校园失物招领平台（hw1-campus-lost-found）

《Internet应用开发》（23306046）作业1：使用现代全栈技术栈开发一个动态网站。

> 技术栈：**Next.js 16（App Router + Server Actions）+ Prisma 6 + SQLite + TypeScript**
> 课程对应章节：第三章 3.5–3.7（Next.js、全栈实战），第二章 2.2/2.3（HTTP 与 Web 基础）。

---

## 一、需求分析

### 1.1 背景与问题

校园里每天都有物品被拾到或遗失：校园卡、耳机、雨伞、教材。信息通常散落在微信群、QQ 群和表白墙，存在三个问题：

1. 信息无法检索，翻聊天记录效率低；
2. 没有统一的状态管理，物品已归还但帖子还在，反复打扰；
3. 认领过程缺少留痕，容易出现冒领。

本平台把「发布 → 检索 → 认领申请 → 发布者审核 → 状态流转」做成一条完整闭环，并保留操作记录。

### 1.2 用户角色

| 角色 | 权限 |
| --- | --- |
| 游客 | 浏览列表、搜索、筛选、查看详情 |
| 注册用户（USER） | 发布失物/拾物信息、提交认领申请、查看“我的”记录、关闭自己发布的信息 |
| 管理员（ADMIN） | 在普通用户权限之外，可关闭任意信息、查看用户与信息总览 |

### 1.3 功能需求

- **信息发布**：标题、分类、地点、日期、详细描述、联系方式、可选图片地址；服务端字段校验并逐项回显错误。
- **信息检索**：关键词（标题/描述/地点）模糊搜索 + 分类筛选 + 状态筛选 + 分页，筛选条件在翻页时保持。
- **信息详情**：展示完整描述、分类、地点、日期、发布者（学号脱敏）、联系方式与认领申请数。
- **认领流程**：登录用户对「待认领」且不是自己发布的物品提交认领说明；同一用户对同一物品只能申请一次。
- **审核流转**：发布者通过某条申请后，其余待审申请自动拒绝，物品状态变为「已认领」；发布者可拒绝申请；物品可被关闭。
- **我的页面**：我发布的信息（含申请数、状态、关闭入口）与我提交的认领（含进度）。
- **管理后台**：仅 ADMIN 可见，查看用户与信息总览，关闭违规/过期信息。
- **登录注册**：学号 + 密码，密码使用 bcrypt 哈希存储，会话使用 httpOnly Cookie（JWT 签名）。

### 1.4 非功能需求

- 服务端渲染优先，列表页首屏不依赖客户端 JS；
- 所有写操作在服务端二次校验身份与归属，前端隐藏按钮不等于权限控制；
- 输入校验在服务端执行（Zod），前端只做体验层提示；
- 桌面与窄屏均可正常使用；
- 零外部服务依赖：SQLite 单文件数据库，克隆后即可运行。

---

## 二、方案设计

### 2.1 技术选型

| 选择 | 理由 |
| --- | --- |
| Next.js 16 App Router | 课程 3.5 元框架主线；服务端组件直读数据库，避免手写 API 路由 |
| Server Actions | 课程 3.7 口径：表单直接调用服务端函数，写操作后 `revalidatePath` 刷新缓存 |
| Prisma 6 + SQLite | 课程推荐组合；SQLite 零配置，`migrate` + `seed` 即可复现演示数据 |
| Zod | 服务端字段校验，错误信息可逐字段回显，且被单元测试覆盖 |
| jose + bcryptjs | 轻量 JWT 会话与密码哈希，不引入完整认证框架，便于解释实现 |

> 说明：SQLite 不支持 Prisma 枚举，角色与状态使用字符串 + `lib/constants.ts` 常量约束，状态迁移集中在 `lib/status.ts`。

### 2.2 系统架构

```mermaid
flowchart LR
    A[浏览器] -->|HTTP / 表单| B[Next.js App Router]
    B --> C[服务端组件<br/>列表 / 详情 / 我的 / 后台]
    B --> D[Server Actions<br/>登录 / 发布 / 认领 / 审核]
    D --> E[Zod 校验]
    E --> F[鉴权与归属校验]
    F --> G[Prisma Client]
    C --> G
    G --> H[(SQLite: prisma/dev.db)]
```

### 2.3 数据模型

```mermaid
erDiagram
    User ||--o{ Item : "发布"
    User ||--o{ Claim : "申请"
    User ||--o{ Claim : "审核"
    Category ||--o{ Item : "分类"
    Item ||--o{ Claim : "被认领"

    User {
        int id PK
        string studentNo UK "学号"
        string name
        string passwordHash
        string role "USER / ADMIN"
        datetime createdAt
    }
    Category {
        int id PK
        string name UK
        string slug UK
    }
    Item {
        int id PK
        string title
        string description
        string location
        datetime happenedAt
        string status "UNCLAIMED / CLAIMED / CLOSED"
        string imageUrl "可空"
        string contact
        int ownerId FK
        int categoryId FK
        datetime createdAt
        datetime updatedAt
    }
    Claim {
        int id PK
        string message
        string status "PENDING / APPROVED / REJECTED"
        int itemId FK
        int applicantId FK
        int reviewedById FK "可空"
        datetime createdAt
        datetime updatedAt
    }
```

约束与索引：

- `User.studentNo` 唯一；`Category.name`、`Category.slug` 唯一；
- `Claim` 对 `(itemId, applicantId)` 建唯一索引：同一用户对同一物品只能申请一次；
- `Item` 对 `(status, createdAt)`、`(categoryId)` 建索引，服务列表筛选与排序。

### 2.4 目录结构

```text
hw1-campus-lost-found/
├─ app/
│  ├─ actions/            # Server Actions：auth / items / claims
│  ├─ admin/page.tsx      # 管理后台（ADMIN）
│  ├─ components/         # 表单、卡片、分页等组件
│  ├─ items/[id]/page.tsx # 信息详情与认领处理
│  ├─ login|register/     # 登录注册
│  ├─ me/page.tsx         # 我的发布 / 我的认领
│  ├─ publish/page.tsx    # 发布信息
│  ├─ layout.tsx          # 全站布局与导航（含登录态）
│  ├─ page.tsx            # 首页列表：搜索 / 筛选 / 分页
│  └─ globals.css         # 设计令牌与全站样式
├─ lib/
│  ├─ auth-core.ts        # 密码哈希、JWT 签发与校验（可单测）
│  ├─ auth.ts             # Cookie 会话与 getCurrentUser
│  ├─ constants.ts        # 角色、状态、分页大小等常量
│  ├─ db.ts               # Prisma 客户端单例
│  ├─ format.ts           # 日期格式化、学号脱敏
│  ├─ status.ts           # 物品状态机与审核条件（可单测）
│  └─ validation.ts       # Zod 校验模式
├─ prisma/
│  ├─ schema.prisma
│  ├─ migrations/         # 已提交的迁移文件
│  └─ dev.db              # 本地数据库（不入库）
├─ scripts/seed.mjs       # 演示数据种子
├─ tests/                 # Vitest 单元测试
├─ docs/答辩要点.md        # 关键实现问答清单
├─ AI_USAGE.md
└─ README.md
```

### 2.5 关键设计

**鉴权**：登录/注册成功后签发 HS256 JWT，写入 `httpOnly + SameSite=Lax` 的 `lof_session` Cookie，有效期 7 天。`getCurrentUser()` 在服务端读取 Cookie → 校验签名 → 查库确认用户仍存在。页面与 Server Action 都调用它做守卫；`/admin` 非管理员直接 `notFound()`，避免暴露后台存在性。

**写操作安全**：`closeItemAction` 校验「发布者本人或管理员」；`reviewClaimAction` 校验「物品发布者本人或管理员」且申请仍为待审核、物品仍为待认领；`createClaimAction` 校验不能认领自己的物品、物品必须待认领、同一用户不能重复申请。

**状态机**：`lib/status.ts` 集中定义 `UNCLAIMED → CLAIMED / CLOSED`、`CLAIMED → CLOSED`，关闭为终态。审核通过使用 `prisma.$transaction` 同时完成「本条通过 + 其余待审拒绝 + 物品置为已认领」，避免部分成功。

**检索与分页**：`searchParams` 在服务端解析，`where` 条件动态拼装；分页大小 9 条，页码越界自动收敛到最后一页；分页链接保留搜索/分类/状态参数。

**渲染策略**：所有依赖数据库与会话的页面显式 `export const dynamic = "force-dynamic"`，保证干净克隆在 `prisma migrate` 之前不会在构建期访问数据库。

### 2.6 界面预览

| 首页（搜索 / 筛选 / 分页） | 信息详情 |
| --- | --- |
| ![首页](./docs/screenshots/home.png) | ![详情](./docs/screenshots/detail.png) |

| 管理后台（仅管理员） | 移动端 |
| --- | --- |
| ![管理后台](./docs/screenshots/admin.png) | ![移动端](./docs/screenshots/mobile-home.png) |

---

## 三、快速开始
### 3.1 环境要求

- Node.js ≥ 20.9（开发与验证使用 Node 26.13.1）
- npm（随 Node 安装）

### 3.2 安装与初始化

```bash
git clone <仓库地址>
cd hw1-campus-lost-found

npm install            # 安装依赖，postinstall 会自动执行 prisma generate

# Windows PowerShell
copy .env.example .env
# macOS / Linux
# cp .env.example .env

npx prisma migrate deploy   # 建表（或首次开发用 npx prisma migrate dev）
npm run db:seed             # 写入演示数据（会清空现有数据）

npm run dev                 # http://localhost:3000
```

生产模式验证：

```bash
npm run build
npm start                   # http://localhost:3000
```

### 3.3 演示账号

| 角色 | 学号 | 密码 |
| --- | --- | --- |
| 管理员 | `20230001` | `Admin@123456` |
| 普通用户 | `20230002` | `User@123456` |
| 普通用户 | `20230003` | `User@123456` |
| 普通用户 | `20230004` | `User@123456` |

### 3.4 建议演示流程

1. 未登录访问首页，使用关键词「雨伞」与分类「电子数码」筛选，翻页确认条件保持；
2. 用 `20230002 / User@123456` 登录，发布一条新信息（可先提交空表单观察逐字段校验）；
3. 退出后用 `20230003 / User@123456` 登录，进入该信息详情提交认领申请；
4. 换回发布者账号，在详情页“认领申请”区域点击「通过」，观察物品变为「已认领」；
5. 用管理员账号 `20230001 / Admin@123456` 进入「管理」页，关闭一条信息；
6. 用普通用户访问 `/admin`，应得到 404。

---

## 四、测试

```bash
npm test
```

当前 4 个测试文件、25 条用例，覆盖：

- 注册/登录/发布/认领的 Zod 校验规则（合法输入、非法学号、短密码、密码不一致、未来日期、非法图片地址、短认领说明）；
- 物品状态机与认领审核条件（合法迁移、非法迁移、终态、未知状态）；
- 密码哈希验证与 JWT 签发/篡改/乱码校验；
- 学号脱敏与日期输入格式。

---

## 五、已知限制与后续可扩展点

- 图片仅支持外链地址，未实现文件上传（课程作业范围外；可扩展为对象存储或本地 `/public` 上传）。
- 被拒绝的认领申请不能再次提交（由唯一索引约束），如需重试需增加“重新申请”流程或放宽约束。
- 未实现找回密码、邮箱验证、验证码与登录限流。
- 未实现软删除与审计日志；关闭信息只改变状态。
- 部署到公网时需设置 `SESSION_SECRET`、使用 HTTPS，并将 Cookie 的 `secure` 交由生产环境生效。

---

## 六、AI 使用声明

本项目在开发过程中使用了 AI 编程工具辅助，具体工具、用途、采用程度见仓库根目录 [`AI_USAGE.md`](./AI_USAGE.md)。所有提交代码均已阅读、运行验证，并准备了 [`docs/答辩要点.md`](./docs/答辩要点.md) 以应对课程抽查答辩。

---

## 七、参考

- 课程讲义第三章 3.5–3.7；示例 `fullstack-app`（部门管理系统骨架，仅作结构参考，业务与实现均为本项目自行设计）。
- Next.js 官方文档（App Router、Server Actions、`cookies()`）。
- Prisma 官方文档（SQLite、迁移、事务）。
