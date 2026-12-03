// miniprogram/pages/index/index.js
// 银果剧场（首页）：一个页面承载 4 个画面状态
// view = home（今天，讲讲您的故事）/ list（全部影片·视频排行榜）/ search（搜电影）/ fav（我的收藏）
// 重要：本模块只用本地假数据，不请求后端、不调用 AI、不依赖任何其他模块。

// ---------- 假数据：影片列表 ----------
// cover 用渐变色代替封面图，避免依赖图片资源；字号与按钮规范见 index.wxss。
const MOVIE_SEED = [
  {
    id: 'm1',
    title: '银杏树下',
    cat: '家庭',
    duration: '12分30秒',
    viewsText: '3.2万次播放',
    viewsNum: 32000,
    likes: '8600人点赞',
    desc: '老院子里，祖孙俩终于把那句“我想你”说出了口。',
    cover: 'linear-gradient(135deg,#8E3B2F,#D98245)'
  },
  {
    id: 'm2',
    title: '老街的灯',
    cat: '温情',
    duration: '9分18秒',
    viewsText: '2.8万次播放',
    viewsNum: 28000,
    likes: '7300人点赞',
    desc: '修灯老人守了三十年的那条街，今年亮到了尽头。',
    cover: 'linear-gradient(135deg,#7A4B2B,#C99A5B)'
  },
  {
    id: 'm3',
    title: '一碗热汤',
    cat: '亲情',
    duration: '7分45秒',
    viewsText: '2.5万次播放',
    viewsNum: 25000,
    likes: '6900人点赞',
    desc: '一碗汤从厨房端到病房，走了两代人的路。',
    cover: 'linear-gradient(135deg,#9C3D3D,#E08A6B)'
  },
  {
    id: 'm4',
    title: '渡口',
    cat: '剧情',
    duration: '15分02秒',
    viewsText: '2.1万次播放',
    viewsNum: 21000,
    likes: '5800人点赞',
    desc: '摆渡人最后一班船，等的是一个迟到了四十年的约定。',
    cover: 'linear-gradient(135deg,#33586B,#6FA3A8)'
  },
  {
    id: 'm5',
    title: '晒秋',
    cat: '纪实',
    duration: '10分36秒',
    viewsText: '1.9万次播放',
    viewsNum: 19000,
    likes: '5100人点赞',
    desc: '山村里的颜色和日子，一起被摊开在竹匾上。',
    cover: 'linear-gradient(135deg,#8A6A22,#D9B44A)'
  },
  {
    id: 'm6',
    title: '写给未来的信',
    cat: '爱情',
    duration: '11分20秒',
    viewsText: '1.7万次播放',
    viewsNum: 17000,
    likes: '4600人点赞',
    desc: '两位老人互相读信，读完才发现是同一封。',
    cover: 'linear-gradient(135deg,#6B4166,#B77BA8)'
  },
  {
    id: 'm7',
    title: '归来',
    cat: '家庭',
    duration: '8分50秒',
    viewsText: '1.5万次播放',
    viewsNum: 15000,
    likes: '4200人点赞',
    desc: '离家半辈子的人，在门口站了很久才敢敲门。',
    cover: 'linear-gradient(135deg,#4B5B33,#8FA66B)'
  },
  {
    id: 'm8',
    title: '山那边',
    cat: '励志',
    duration: '13分10秒',
    viewsText: '1.2万次播放',
    viewsNum: 12000,
    likes: '3800人点赞',
    desc: '教书四十年，她第一次带学生翻过那座山。',
    cover: 'linear-gradient(135deg,#2F5C55,#67A79A)'
  }
];

// ---------- 假数据：分类与热搜词 ----------
const CAT_LIST = ['全部', '家庭', '温情', '亲情', '剧情', '纪实', '爱情', '励志'];
const HOT_WORDS = ['银杏树下', '家庭', '老街的灯', '一碗热汤', '归来'];

// 页面标题映射（切换状态时同步更新导航栏，不需要改 app.json）
const TITLE_MAP = {
  home: '银果剧场',
  list: '全部影片',
  search: '搜电影',
  fav: '我的收藏'
};

Page({
  data: {
    // 当前画面：home / list / search / fav（同一页面内切换，不拆多页面）
    view: 'home',

    // 影片列表里的二级切换：all = 全部影片，rank = 视频排行榜
    listTab: 'all',
    cat: '全部',
    catList: CAT_LIST,

    // 搜电影：keyword 是输入框里的字，searchKeyword 是真正提交搜索的词
    keyword: '',
    searchKeyword: '',
    searched: false,
    hotWords: HOT_WORDS,

    // 假数据集合
    movies: [],          // 全部影片（带收藏标记）
    rankMovies: [],      // 按播放量排序的榜单
    listMovies: [],      // 当前分类下要显示的影片
    featuredMovies: [],  // 首页“今日推荐”
    topMovies: [],       // 首页“大家都在看”前三名
    searchResults: [],
    favorites: ['m1', 'm3', 'm6'], // 默认假收藏
    favMovies: [],
    myStories: [
      { id: 's1', text: '想拍拍我妈年轻时候的样子。', date: '3天前' }
    ],

    // 弹层与提示
    detail: null,        // 影片详情弹层当前影片
    storyModalOpen: false,
    storyDraft: '',
    toast: ''
  },

  onLoad: function () {
    this.setNavTitle('home');
    this.refreshDerived();
  },

  // ---------- 通用工具 ----------
  // 更新导航栏标题（非微信环境跳过，方便本地静态检查）
  setNavTitle: function (view) {
    if (typeof wx !== 'undefined' && wx.setNavigationBarTitle) {
      wx.setNavigationBarTitle({ title: TITLE_MAP[view] || '银果剧场' });
    }
  },

  // 轻量提示：大字、停留 1.8 秒后自动消失
  showToast: function (text) {
    if (this._toastTimer) {
      clearTimeout(this._toastTimer);
    }
    this.setData({ toast: text });
    const that = this;
    this._toastTimer = setTimeout(function () {
      that.setData({ toast: '' });
      that._toastTimer = null;
    }, 1800);
  },

  // 阻止弹层内部点击冒泡到遮罩（避免点卡片内容就关闭弹层）
  noop: function () {},

  // ---------- 数据派生：所有列表都由假数据 + 当前状态算出来 ----------
  refreshDerived: function () {
    const data = this.data;
    const favs = data.favorites;

    // 给每部影片补上“是否已收藏”标记，模板里直接用 item.fav 判断
    const movies = MOVIE_SEED.map(function (m) {
      return Object.assign({}, m, { fav: favs.indexOf(m.id) >= 0 });
    });

    // 视频排行榜：按播放量从高到低，并补上名次
    const rankMovies = movies.slice().sort(function (a, b) {
      return b.viewsNum - a.viewsNum;
    }).map(function (m, i) {
      return Object.assign({}, m, { rank: i + 1 });
    });

    // 影片列表：排行榜或全部影片，再按选中分类过滤
    const base = data.listTab === 'rank' ? rankMovies : movies;
    const listMovies = data.cat === '全部'
      ? base
      : base.filter(function (m) { return m.cat === data.cat; });

    // 收藏列表
    const favMovies = movies.filter(function (m) { return m.fav; });

    // 搜索结果：提交后才计算，匹配片名 / 分类 / 简介
    const kw = data.searchKeyword.trim();
    const searchResults = kw
      ? movies.filter(function (m) {
          return m.title.indexOf(kw) >= 0 ||
                 m.cat.indexOf(kw) >= 0 ||
                 m.desc.indexOf(kw) >= 0;
        })
      : [];

    this.setData({
      movies: movies,
      rankMovies: rankMovies,
      listMovies: listMovies,
      favMovies: favMovies,
      searchResults: searchResults,
      featuredMovies: movies.slice(0, 2),
      topMovies: rankMovies.slice(0, 3)
    });
  },

  // ---------- 画面切换 ----------
  // 底部导航 / 快捷入口统一走这里；data-tab 可顺带切换“全部影片 / 视频排行榜”
  goView: function (e) {
    const ds = e.currentTarget.dataset;
    const view = ds.view;
    const patch = { view: view };
    if (ds.tab) {
      patch.listTab = ds.tab;
      patch.cat = '全部';
    }
    this.setData(patch, () => {
      this.setNavTitle(view);
      this.refreshDerived();
      this.scrollToTop();
    });
  },

  // 兼容带事件对象的写法（快捷入口与底部导航都传 data-view）
  switchView: function (e) {
    this.goView(e);
  },

  scrollToTop: function () {
    if (typeof wx !== 'undefined' && wx.pageScrollTo) {
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
    }
  },

  // ---------- 全部影片 / 排行榜 ----------
  switchListTab: function (e) {
    this.setData({ listTab: e.currentTarget.dataset.tab }, () => {
      this.refreshDerived();
    });
  },

  switchCat: function (e) {
    this.setData({ cat: e.currentTarget.dataset.cat }, () => {
      this.refreshDerived();
    });
  },

  // ---------- 搜电影 ----------
  onKeywordInput: function (e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch: function () {
    const kw = (this.data.keyword || '').trim();
    if (!kw) {
      this.showToast('请先输入影片名字');
      return;
    }
    this.setData({ searchKeyword: kw, searched: true }, () => {
      this.refreshDerived();
      if (this.data.searchResults.length === 0) {
        this.showToast('没有找到相关影片');
      }
    });
  },

  onClearKeyword: function () {
    this.setData({ keyword: '', searchKeyword: '', searched: false }, () => {
      this.refreshDerived();
    });
  },

  onHotWordTap: function (e) {
    const word = e.currentTarget.dataset.word;
    this.setData({
      keyword: word,
      searchKeyword: word,
      searched: true,
      view: 'search'
    }, () => {
      this.setNavTitle('search');
      this.refreshDerived();
    });
  },

  // ---------- 收藏 ----------
  // 统一入口：影片卡片、收藏页、详情弹层都调用它
  toggleFavById: function (id) {
    const favs = this.data.favorites.slice();
    const index = favs.indexOf(id);
    const added = index < 0;
    if (added) {
      favs.push(id);
    } else {
      favs.splice(index, 1);
    }
    this.setData({ favorites: favs }, () => {
      this.refreshDerived();
      // 详情弹层如果正开着，同步它的收藏状态
      if (this.data.detail && this.data.detail.id === id) {
        this.setData({ 'detail.fav': added });
      }
    });
    this.showToast(added ? '已加入我的收藏' : '已取消收藏');
  },

  onToggleFav: function (e) {
    this.toggleFavById(e.currentTarget.dataset.id);
  },

  // ---------- 影片详情 ----------
  onMovieTap: function (e) {
    const id = e.currentTarget.dataset.id;
    const movie = this.data.movies.find(function (m) { return m.id === id; });
    if (movie) {
      this.setData({ detail: movie });
    }
  },

  onCloseDetail: function () {
    this.setData({ detail: null });
  },

  onPlayTip: function (e) {
    this.onMovieTap(e);
    this.showToast('演示数据：影片播放由负责人接入');
  },

  // ---------- 讲讲我的故事（本地假交互，不调用 AI） ----------
  onStoryTap: function () {
    this.setData({ storyModalOpen: true, storyDraft: '' });
  },

  onStoryInput: function (e) {
    this.setData({ storyDraft: e.detail.value });
  },

  onStoryCancel: function () {
    this.setData({ storyModalOpen: false, storyDraft: '' });
  },

  onStorySave: function () {
    const text = (this.data.storyDraft || '').trim();
    if (!text) {
      this.showToast('先写几句再保存吧');
      return;
    }
    const story = {
      id: 's' + Date.now(),
      text: text,
      date: '刚刚'
    };
    this.setData({
      myStories: [story].concat(this.data.myStories),
      storyModalOpen: false,
      storyDraft: ''
    });
    this.showToast('已存入我的故事（演示数据）');
  }
});
