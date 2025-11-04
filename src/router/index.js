import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

/* Layout */
import Layout from '@/layout'

/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
    noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
    activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
  }
 */

// 公共路由
export const constantRoutes = [
  // 重定向
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect')
      }
    ]
  },
  // 客户端
  {
    path: '/client',
    component: () => import('@/views/client'),
    hidden: true,
    children: [
      {
        path: 'home',
        component: () => import('@/views/client/home/index'),
        name: 'ClientHome',
        hidden: true,
        meta: { title: '客户端首页' }
      },
      {
        path: 'borcart',
        component: () => import('@/views/client/borcart/index'),
        name: 'BorCart',
        hidden: true,
        meta: { title: '借阅车' }
      },
      {
        path: 'myborrow',
        component: () => import('@/views/client/myborrow/index'),
        name: 'Myborrow',
        hidden: true,
        meta: { title: '我的借阅' }
      },
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index'),
        name: 'ClientProfile',
        hidden: true,
        meta: { title: '个人资料' }
      }
    ]
  },
  // 登录
  {
    path: '/login',
    component: () => import('@/views/login'),
    hidden: true
  },
  // 注册
  {
    path: '/register',
    component: () => import('@/views/register'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error/401'),
    hidden: true
  },
  // 管理端首页
  {
    path: '',
    component: Layout,
    redirect: 'index',
    children: [
      {
        path: 'index',
        component: () => import('@/views/home'),
        name: 'Index',
        meta: { title: '首页', icon: 'dashboard', affix: true }
      }
    ]
  },
  // 个人中心
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: () => import('@/views/system/user/profile/index'),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  }
]

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes = [
  // 系统管理
  {
    path: '/system',
    component: Layout,
    redirect: 'noRedirect',
    name: 'System',
    meta: { title: '系统管理', icon: 'system' },
    children: [
      // 用户管理
      {
        path: 'user',
        component: () => import('@/views/system/user/index'),
        name: 'User',
        meta: { title: '用户管理', icon: 'user', permissions: ['system:user:list'] }
      },
      // 角色管理
      {
        path: 'role',
        component: () => import('@/views/system/role/index'),
        name: 'Role',
        meta: { title: '角色管理', icon: 'role', permissions: ['system:role:list'] }
      },
      // 部门管理
      {
        path: 'dept',
        component: () => import('@/views/system/dept/index'),
        name: 'Dept',
        meta: { title: '部门管理', icon: 'dept', permissions: ['system:dept:list'] }
      },
      // 岗位管理
      {
        path: 'post',
        component: () => import('@/views/system/post/index'),
        name: 'Post',
        meta: { title: '岗位管理', icon: 'post', permissions: ['system:post:list'] }
      },
      // 菜单管理
      {
        path: 'menu',
        component: () => import('@/views/system/menu/index'),
        name: 'Menu',
        meta: { title: '菜单管理', icon: 'menu', permissions: ['system:menu:list'] }
      },
      // 字典管理
      {
        path: 'dict',
        component: () => import('@/views/system/dict/index'),
        name: 'Dict',
        meta: { title: '字典管理', icon: 'dict', permissions: ['system:dict:list'] }
      },
      // 配置管理
      {
        path: 'config',
        component: () => import('@/views/system/config/index'),
        name: 'Config',
        meta: { title: '配置管理', icon: 'config', permissions: ['system:config:list'] }
      },
      // 通知公告
      {
        path: 'notice',
        component: () => import('@/views/system/notice/index'),
        name: 'Notice',
        meta: { title: '通知公告', icon: 'notice', permissions: ['system:notice:list'] }
      },
      // 档案类型管理
      {
        path: 'type',
        component: () => import('@/views/system/type/index'),
        name: 'FileType',
        meta: { title: '档案类型管理', icon: 'file', permissions: ['system:type:list'] }
      },
      // 大屏展示
      {
        path: 'bigScreen',
        component: () => import('@/views/system/bigScreen/index'),
        name: 'BigScreen',
        meta: { title: '大屏展示', icon: 'dashboard', permissions: ['system:bigScreen:view'] }
      },
      // ES搜索
      {
        path: 'esSearch',
        component: () => import('@/views/system/esSearch/index'),
        name: 'EsSearch',
        meta: { title: 'ES搜索', icon: 'search', permissions: ['system:esSearch:search'] }
      }
    ]
  },
  
  // 档案管理
  {
    path: '/archive',
    component: Layout,
    redirect: 'noRedirect',
    name: 'Archive',
    meta: { title: '档案管理', icon: 'archive' },
    children: [
      // 档案文件管理
      {
        path: 'archFileHome',
        component: () => import('@/views/system/archFileHome/index'),
        name: 'ArchFileHome',
        meta: { title: '档案文件管理', icon: 'file', permissions: ['system:archFile:list'] }
      },
      // 档案册管理
      {
        path: 'bookHome',
        component: () => import('@/views/system/bookHome/index'),
        name: 'BookHome',
        meta: { title: '档案册管理', icon: 'book', permissions: ['system:bookHome:list'] }
      },
      // 借阅管理
      {
        path: 'borrowHome',
        component: () => import('@/views/system/borrowHome/index'),
        name: 'BorrowHome',
        meta: { title: '借阅管理', icon: 'borrow', permissions: ['system:borrowHome:list'] }
      }
    ]
  },
  
  // 监控管理
  {
    path: '/monitor',
    component: Layout,
    redirect: 'noRedirect',
    name: 'Monitor',
    meta: { title: '监控管理', icon: 'monitor' },
    children: [
      // 在线用户
      {
        path: 'online',
        component: () => import('@/views/monitor/online/index'),
        name: 'Online',
        meta: { title: '在线用户', icon: 'online', permissions: ['monitor:online:list'] }
      },
      // 登录日志
      {
        path: 'logininfor',
        component: () => import('@/views/monitor/logininfor/index'),
        name: 'Logininfor',
        meta: { title: '登录日志', icon: 'logininfor', permissions: ['monitor:logininfor:list'] }
      },
      // 操作日志
      {
        path: 'operlog',
        component: () => import('@/views/monitor/operlog/index'),
        name: 'Operlog',
        meta: { title: '操作日志', icon: 'operlog', permissions: ['monitor:operlog:list'] }
      },
      // 定时任务
      {
        path: 'job',
        component: () => import('@/views/monitor/job/index'),
        name: 'Job',
        meta: { title: '定时任务', icon: 'job', permissions: ['monitor:job:list'] }
      },
      // 缓存监控
      {
        path: 'cache',
        component: () => import('@/views/monitor/cache/index'),
        name: 'Cache',
        meta: { title: '缓存监控', icon: 'cache', permissions: ['monitor:cache:list'] }
      },
      // 服务器监控
      {
        path: 'server',
        component: () => import('@/views/monitor/server/index'),
        name: 'Server',
        meta: { title: '服务器监控', icon: 'server', permissions: ['monitor:server:list'] }
      },
      // Druid监控
      {
        path: 'druid',
        component: () => import('@/views/monitor/druid/index'),
        name: 'Druid',
        meta: { title: 'Druid监控', icon: 'druid', permissions: ['monitor:druid:list'] }
      }
    ]
  },
  
  // 工具管理
  {
    path: '/tool',
    component: Layout,
    redirect: 'noRedirect',
    name: 'Tool',
    meta: { title: '工具管理', icon: 'tool' },
    children: [
      // 代码生成
      {
        path: 'gen',
        component: () => import('@/views/tool/gen/index'),
        name: 'Gen',
        meta: { title: '代码生成', icon: 'code', permissions: ['tool:gen:list'] }
      },
      // 构建工具
      {
        path: 'build',
        component: () => import('@/views/tool/build/index'),
        name: 'Build',
        meta: { title: '构建工具', icon: 'build', permissions: ['tool:build:build'] }
      },
      // 系统属性
      {
        path: 'prop',
        component: () => import('@/views/tool/prop/index'),
        name: 'Prop',
        meta: { title: '系统属性', icon: 'prop', permissions: ['tool:prop:list'] }
      },
      // 数据库表
      {
        path: 'table',
        component: () => import('@/views/tool/table/index'),
        name: 'Table',
        meta: { title: '数据库表', icon: 'table', permissions: ['tool:table:list'] }
      },
      // Swagger文档
      {
        path: 'swagger',
        component: () => import('@/views/tool/swagger/index'),
        name: 'Swagger',
        meta: { title: 'Swagger文档', icon: 'swagger', permissions: ['tool:swagger:view'] }
      }
    ]
  },
  
  // 组件管理
  {
    path: '/components',
    component: Layout,
    redirect: 'noRedirect',
    name: 'Components',
    meta: { title: '组件管理', icon: 'component' },
    children: [
      // 图标管理
      {
        path: 'icons',
        component: () => import('@/views/components/icons/index'),
        name: 'Icons',
        meta: { title: '图标管理', icon: 'icon', permissions: ['components:icons:view'] }
      }
    ]
  },
  
  // 特殊路由 - 用户授权角色
  {
    path: '/system/user-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:user:edit'],
    children: [
      {
        path: 'role/:userId(\\d+)',
        component: () => import('@/views/system/user/authRole'),
        name: 'AuthRole',
        meta: { title: '分配角色', activeMenu: '/system/user' }
      }
    ]
  },
  // 特殊路由 - 角色授权用户
  {
    path: '/system/role-auth',
    component: Layout,
    hidden: true,
    permissions: ['system:role:edit'],
    children: [
      {
        path: 'user/:roleId(\\d+)',
        component: () => import('@/views/system/role/authUser'),
        name: 'AuthUser',
        meta: { title: '分配用户', activeMenu: '/system/role' }
      }
    ]
  },
  // 特殊路由 - 字典数据
  {
    path: '/system/dict-data',
    component: Layout,
    hidden: true,
    permissions: ['system:dict:list'],
    children: [
      {
        path: 'index/:dictId(\\d+)',
        component: () => import('@/views/system/dict/data'),
        name: 'Data',
        meta: { title: '字典数据', activeMenu: '/system/dict' }
      }
    ]
  },
  // 特殊路由 - 任务日志
  {
    path: '/monitor/job-log',
    component: Layout,
    hidden: true,
    permissions: ['monitor:job:list'],
    children: [
      {
        path: 'index',
        component: () => import('@/views/monitor/job/log'),
        name: 'JobLog',
        meta: { title: '调度日志', activeMenu: '/monitor/job' }
      }
    ]
  },
  // 特殊路由 - 修改生成配置
  {
    path: '/tool/gen-edit',
    component: Layout,
    hidden: true,
    permissions: ['tool:gen:edit'],
    children: [
      {
        path: 'index/:tableId(\\d+)',
        component: () => import('@/views/tool/gen/editTable'),
        name: 'GenEdit',
        meta: { title: '修改生成配置', activeMenu: '/tool/gen' }
      }
    ]
  },
  
  // 404页面必须放在最后
  {
    path: '*',
    redirect: '/404',
    hidden: true
  }
]

export default new Router({
  mode: 'history', // 去掉url中的#
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})
