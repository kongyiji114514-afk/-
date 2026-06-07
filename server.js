import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 36036;
const DATA_FILE = path.join(__dirname, 'data.json');

// 在线用户管理
const onlineUsers = new Map();
const HEARTBEAT_TIMEOUT = 30000; // 30秒无心跳视为离线

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const initData = () => {
  if (!fs.existsSync(DATA_FILE)) {
    const defaultData = {
      users: [{ id: '1', username: 'demo', password: '123456' }],
      posts: [
        {
          id: '1',
          title: '欢迎来到快乐二小区！',
          content: '这是我们温暖的小社区，欢迎大家分享生活中的点滴快乐！',
          authorId: '1',
          authorName: 'demo',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          category: 'daily',
          views: 0,
          isPinned: true
        },
        {
          id: '2',
          title: '今日待办事项',
          content: '1. 完成项目报告\n2. 健身30分钟\n3. 阅读30分钟',
          authorId: '1',
          authorName: 'demo',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          category: 'note',
          views: 0,
          isPinned: false
        },
        {
          id: '3',
          title: '周末计划',
          content: '这个周末要去公园野餐，希望天气好！',
          authorId: '1',
          authorName: 'demo',
          createdAt: new Date(Date.now() - 300000).toISOString(),
          category: 'daily',
          views: 0,
          isPinned: false
        },
        {
          id: '4',
          title: '周末去哪玩？',
          content: '大家帮忙投票决定周末的活动吧！',
          authorId: '1',
          authorName: 'demo',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          category: 'vote',
          views: 0,
          isPinned: false,
          voteOptions: [
            { id: 'opt1', text: '去公园野餐', count: 5 },
            { id: 'opt2', text: '看电影', count: 3 },
            { id: 'opt3', text: '宅家休息', count: 2 }
          ],
          votedUsers: []
        },
        {
          id: '5',
          title: '寻找丢失的钥匙',
          content: '在小区南门附近丢失一把蓝色钥匙，捡到的邻居请联系！',
          authorId: '1',
          authorName: 'demo',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          category: 'lost',
          views: 0,
          isPinned: false
        }
      ],
      totalViews: 0,
      siteConfig: {
        introTitle: '快乐二小区',
        introContent: '一个温暖的小社区，分享生活中的快乐瞬间！'
      },
      votedPostIds: []
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
  }
};

const readData = () => {
  if (fs.existsSync(DATA_FILE)) {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  }
  return null;
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// 清理过期在线用户
const cleanupExpiredUsers = () => {
  const now = Date.now();
  for (const [sessionId, lastHeartbeat] of onlineUsers.entries()) {
    if (now - lastHeartbeat > HEARTBEAT_TIMEOUT) {
      onlineUsers.delete(sessionId);
    }
  }
};

// 每10秒清理一次过期用户
setInterval(cleanupExpiredUsers, 10000);

initData();

app.get('/api/data', (req, res) => {
  const data = readData();
  res.json(data);
});

app.post('/api/data', (req, res) => {
  const newData = req.body;
  writeData(newData);
  res.json({ success: true });
});

// 心跳接口
app.post('/api/heartbeat', (req, res) => {
  const { sessionId } = req.body;
  if (sessionId) {
    onlineUsers.set(sessionId, Date.now());
  }
  res.json({ 
    onlineCount: onlineUsers.size,
    timestamp: Date.now()
  });
});

// 在线人数
app.get('/api/online', (req, res) => {
  cleanupExpiredUsers();
  res.json({ 
    onlineCount: onlineUsers.size,
    timestamp: Date.now()
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在 http://0.0.0.0:${PORT}`);
  console.log(`局域网访问地址: http://192.168.1.55:${PORT}`);
});
