import router from './router'
import store from './store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import Cookies from "js-cookie"

NProgress.configure({ showSpinner: false })

router.beforeEach((to, from, next) => {
  NProgress.start()
  to.meta.title && store.dispatch('settings/setTitle', to.meta.title)
  
  // 屏蔽登录验证，直接放行所有路由
  // 模拟已登录状态，设置loginType为管理平台
  Cookies.set('loginType', '2')
  
  // 自动添加路由
  if (store.getters.roles.length === 0) {
    // 模拟角色数据
    store.commit('SET_ROLES', ['admin'])
    
    // 手动提交空路由到 store，避免调用后端接口
    store.commit('permission/SET_ROUTES', [])
    store.commit('permission/SET_SIDEBAR_ROUTERS', [])
    
    next({ ...to, replace: true })
  } else {
    next()
  }
})

router.afterEach(() => {
  NProgress.done()
})
