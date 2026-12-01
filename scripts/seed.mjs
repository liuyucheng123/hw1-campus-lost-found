// 演示数据种子脚本：npm run db:seed
// 会清空现有数据后重新写入，便于本地反复演示；请勿在生产环境运行。
import { PrismaClient } from "@prisma/client";
import * as bcryptModule from "bcryptjs";

const bcrypt = bcryptModule.default ?? bcryptModule;
const prisma = new PrismaClient();

const daysAgo = (days) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
};

const CATEGORIES = [
  { name: "证件卡类", slug: "cards" },
  { name: "电子数码", slug: "electronics" },
  { name: "书籍文具", slug: "books" },
  { name: "衣物配饰", slug: "clothing" },
  { name: "其他", slug: "others" },
];

const USERS = [
  { studentNo: "20230001", name: "教务老师", role: "ADMIN", password: "Admin@123456" },
  { studentNo: "20230002", name: "王小明", role: "USER", password: "User@123456" },
  { studentNo: "20230003", name: "李思远", role: "USER", password: "User@123456" },
  { studentNo: "20230004", name: "张雨桐", role: "USER", password: "User@123456" },
];

// categorySlug / ownerIndex 对应上面的分类与用户数组
const ITEMS = [
  {
    title: "图书馆三楼拾到黑色长柄雨伞",
    description:
      "伞面纯黑，木质长柄，伞骨有一处轻微变形，手柄处缠着一圈灰色胶带。放在三楼东侧靠窗座位，失主可描述伞套颜色。",
    categorySlug: "others",
    ownerIndex: 1,
    location: "东区图书馆三楼自习区",
    days: 1,
    status: "UNCLAIMED",
    contact: "微信：lostfound_wang",
  },
  {
    title: "一食堂门口捡到校园卡一张",
    description:
      "卡面姓名李同学，学号尾号 0213，卡套是透明磨砂材质，背面贴了一张课程表贴纸。已交至一食堂服务台登记。",
    categorySlug: "cards",
    ownerIndex: 1,
    location: "一食堂正门",
    days: 2,
    status: "UNCLAIMED",
    contact: "邮箱：lostfound@example.com",
  },
  {
    title: "教学楼 A201 遗失白色蓝牙耳机充电盒",
    description:
      "白色充电盒，盒盖内侧有一道浅浅划痕，右耳耳机仍在盒内。课后发现落在座位抽屉里，回去时已不见。",
    categorySlug: "electronics",
    ownerIndex: 2,
    location: "教学楼 A201",
    days: 3,
    status: "UNCLAIMED",
    contact: "手机：138****0213",
  },
  {
    title: "拾到蓝色保温杯（杯身有猫咪贴纸）",
    description:
      "500ml 蓝色保温杯，杯盖为灰色，杯身贴了两张橘猫贴纸，杯底刻有字母 W。目前在宿管阿姨处暂存。",
    categorySlug: "others",
    ownerIndex: 3,
    location: "7 号宿舍楼一层大厅",
    days: 4,
    status: "UNCLAIMED",
    contact: "微信：yutong_zhang",
  },
  {
    title: "《数学分析》教材（上册）遗失",
    description:
      "蓝色封皮，扉页写有姓名和班级，书内夹着一份手写笔记与两张书签。可能在二教 305 或图书馆二楼。",
    categorySlug: "books",
    ownerIndex: 1,
    location: "二教 305 / 图书馆二楼",
    days: 5,
    status: "UNCLAIMED",
    contact: "邮箱：wangxiaoming@example.com",
  },
  {
    title: "宿舍钥匙串（挂着小熊挂件）",
    description:
      "三把钥匙加一个门禁扣，挂着棕色小熊挂件，钥匙扣上有磨损。在操场看台附近捡到，请描述门禁扣颜色。",
    categorySlug: "others",
    ownerIndex: 2,
    location: "东操场看台",
    days: 6,
    status: "UNCLAIMED",
    contact: "微信：lisi_yuan",
  },
  {
    title: "白色 AirPods Pro 耳机（已找回）",
    description:
      "充电盒外壳有透明保护套，盒内刻有姓名缩写。已通过核对序列号后归还失主，信息保留作记录。",
    categorySlug: "electronics",
    ownerIndex: 1,
    location: "图书馆一楼大厅",
    days: 7,
    status: "CLAIMED",
    contact: "微信：lostfound_wang",
  },
  {
    title: "银色笔记本电源适配器",
    description:
      "65W USB-C 适配器，线材接头处有白色缠线管，插头上贴着一张小标签。在实验楼 B 座三层插座上遗留。",
    categorySlug: "electronics",
    ownerIndex: 3,
    location: "实验楼 B 座三层",
    days: 8,
    status: "UNCLAIMED",
    contact: "邮箱：yutong_zhang@example.com",
  },
  {
    title: "红色针织围巾（操场拾到）",
    description:
      "正红色粗针织围巾，一端有流苏，洗过多次略有起球。早晨在操场跑道边拾到，已晾晒后保管。",
    categorySlug: "clothing",
    ownerIndex: 2,
    location: "东操场跑道",
    days: 9,
    status: "UNCLAIMED",
    contact: "微信：lisi_yuan",
  },
  {
    title: "黑色运动手环遗失",
    description:
      "黑色表带，屏幕边缘有细微划痕，表带扣为金属色。最后一次佩戴是在体育课后，可能掉在更衣室或操场。",
    categorySlug: "electronics",
    ownerIndex: 1,
    location: "体育馆更衣室",
    days: 10,
    status: "UNCLAIMED",
    contact: "手机：139****7788",
  },
  {
    title: "学生证遗失（已补办）",
    description:
      "旧学生证已补办成功，此条信息仅作记录。感谢捡到并联系我的同学。",
    categorySlug: "cards",
    ownerIndex: 2,
    location: "二教走廊",
    days: 12,
    status: "CLOSED",
    contact: "邮箱：lisi_yuan@example.com",
  },
  {
    title: "黑色双肩包（内有笔记本电脑）",
    description:
      "黑色 15 寸双肩包，主袋内有一台银色笔记本与充电线，侧袋有一瓶水。包上挂着灰色小挂件，已联系到失主。",
    categorySlug: "clothing",
    ownerIndex: 1,
    location: "校车南门站台",
    days: 13,
    status: "CLAIMED",
    contact: "微信：lostfound_wang",
  },
  {
    title: "金丝边框眼镜（带蓝色镜布）",
    description:
      "细金丝边框，度数较高，镜盒为深蓝色，盒内有一块蓝色镜布。在图书馆四楼检索区桌上发现。",
    categorySlug: "others",
    ownerIndex: 3,
    location: "图书馆四楼检索区",
    days: 14,
    status: "UNCLAIMED",
    contact: "微信：yutong_zhang",
  },
  {
    title: "透明雨伞（雨季遗失）",
    description:
      "透明直柄雨伞，伞面印有校徽，伞柄为白色塑料。可能遗落在三食堂门口伞架，长期无人认领。",
    categorySlug: "others",
    ownerIndex: 2,
    location: "三食堂门口",
    days: 16,
    status: "UNCLAIMED",
    contact: "邮箱：lisi_yuan@example.com",
  },
  {
    title: "校园一卡通（卡套有挂绳）",
    description:
      "卡套为深蓝色，挂绳上印有学院名称，卡面姓名模糊。已交至学生事务中心，请携带身份证明领取。",
    categorySlug: "cards",
    ownerIndex: 1,
    location: "学生事务中心",
    days: 18,
    status: "UNCLAIMED",
    contact: "邮箱：lostfound@example.com",
  },
  {
    title: "篮球（黑色花纹）",
    description:
      "七号篮球，黑色花纹，气量略不足，球身有一处记号笔写的班级编号。在篮球场东侧围栏边拾到。",
    categorySlug: "others",
    ownerIndex: 3,
    location: "东篮球场",
    days: 20,
    status: "UNCLAIMED",
    contact: "微信：yutong_zhang",
  },
  {
    title: "平板电脑遗失（带灰色保护壳）",
    description:
      "11 寸平板，灰色磁吸保护壳，屏幕上有一张钢化膜，锁屏壁纸为风景照。最后一次使用在图书馆三楼。",
    categorySlug: "electronics",
    ownerIndex: 1,
    location: "图书馆三楼",
    days: 22,
    status: "UNCLAIMED",
    contact: "手机：137****5566",
  },
  {
    title: "红色 U 盘（32G，挂绳）",
    description:
      "红色金属外壳 U 盘，容量 32G，挂绳为黑色，内有一个名为“课程资料”的文件夹。在机房 C 区桌上拾到。",
    categorySlug: "electronics",
    ownerIndex: 2,
    location: "机房 C 区",
    days: 25,
    status: "UNCLAIMED",
    contact: "微信：lisi_yuan",
  },
  {
    title: "有线耳机（白色，3.5mm 接口）",
    description:
      "白色有线耳机，线材有轻微发黄，插头处用透明胶带加固过。放在二教 210 讲台抽屉里。",
    categorySlug: "electronics",
    ownerIndex: 3,
    location: "二教 210",
    days: 28,
    status: "UNCLAIMED",
    contact: "邮箱：yutong_zhang@example.com",
  },
  {
    title: "自行车钥匙（带黄色钥匙圈）",
    description:
      "单把自行车钥匙，配黄色塑料钥匙圈，圈上写有数字 0426。在南门车棚地面拾到，已挂至车棚管理室。",
    categorySlug: "others",
    ownerIndex: 1,
    location: "南门自行车棚",
    days: 30,
    status: "UNCLAIMED",
    contact: "邮箱：lostfound@example.com",
  },
];

const CLAIMS = [
  {
    itemIndex: 1,
    applicantIndex: 2,
    status: "PENDING",
    message: "卡套是透明磨砂的，背面课表贴纸上有我的名字，学号尾号 0213。",
  },
  {
    itemIndex: 6,
    applicantIndex: 3,
    status: "APPROVED",
    message: "充电盒序列号后四位是 88A2，盒盖内侧有我的姓名缩写。",
    reviewerIndex: 0,
  },
  {
    itemIndex: 9,
    applicantIndex: 1,
    status: "REJECTED",
    message: "我丢的是一个黑色手环，表带好像也是黑色的。",
    reviewerIndex: 0,
  },
  {
    itemIndex: 11,
    applicantIndex: 3,
    status: "APPROVED",
    message: "电脑是银色 14 寸，包侧袋里还有一张校园卡和一把车钥匙。",
    reviewerIndex: 0,
  },
];

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("种子脚本会清空数据，禁止在生产环境运行");
  }

  await prisma.claim.deleteMany();
  await prisma.item.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 重置自增计数，保证反复执行种子脚本后演示数据的编号仍然从 1 开始
  await prisma.$executeRawUnsafe("DELETE FROM sqlite_sequence").catch(() => {});

  const categoryBySlug = new Map();
  for (const category of CATEGORIES) {
    categoryBySlug.set(category.slug, await prisma.category.create({ data: category }));
  }

  const users = [];
  for (const user of USERS) {
    const { password, ...rest } = user;
    users.push(
      await prisma.user.create({
        data: { ...rest, passwordHash: await bcrypt.hash(password, 10) },
      }),
    );
  }

  const items = [];
  for (const item of ITEMS) {
    const { categorySlug, ownerIndex, days, ...rest } = item;
    items.push(
      await prisma.item.create({
        data: {
          ...rest,
          categoryId: categoryBySlug.get(categorySlug).id,
          ownerId: users[ownerIndex].id,
          happenedAt: daysAgo(days),
        },
      }),
    );
  }

  for (const claim of CLAIMS) {
    const { itemIndex, applicantIndex, reviewerIndex, ...rest } = claim;
    await prisma.claim.create({
      data: {
        ...rest,
        itemId: items[itemIndex].id,
        applicantId: users[applicantIndex].id,
        reviewedById: reviewerIndex === undefined ? null : users[reviewerIndex].id,
      },
    });
  }

  console.log(
    `种子数据写入完成：${users.length} 个用户、${items.length} 条物品、${CLAIMS.length} 条认领申请`,
  );
}

main()
  .catch((error) => {
    console.error("种子数据写入失败：", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
