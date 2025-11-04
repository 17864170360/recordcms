import { constantRoutes, dynamicRoutes } from '@/router'

// 初始化菜单列表到localStorage
export function initMenuList() {
  // 检查是否已经有缓存的菜单列表
  const cachedMenuList = localStorage.getItem('menuList')
  if (cachedMenuList) {
    return
  }

  // 合并公共路由和动态路由
  const allRoutes = [...constantRoutes, ...dynamicRoutes]

  // 过滤掉不需要在菜单中显示的路由
  const menuRoutes = allRoutes.filter(route => !route.hidden)

  // 转换路由为菜单格式
  const menuList = convertRoutesToMenus(menuRoutes)

  // 保存到localStorage
  localStorage.setItem('menuList', JSON.stringify(menuList))
}

// 转换路由配置为菜单格式
function convertRoutesToMenus(routes) {
  return routes.map((route, index) => {
    const menu = {
      id: `${index + 1}`,
      name: route.name,
      path: route.path,
      title: route.meta?.title || '',
      icon: route.meta?.icon || '',
      badge: route.meta?.badge || '',
      badgeType: route.meta?.badgeType || 'info',
      hidden: route.hidden || false,
      disabled: route.disabled || false,
      sort: route.sort || index + 1,
      children: []
    }

    // 如果有子路由，递归转换
    if (route.children && route.children.length > 0) {
      menu.children = convertRoutesToMenus(route.children)
    }

    return menu
  })
}

// 从localStorage获取菜单列表
export function getMenuList() {
  const cachedMenuList = localStorage.getItem('menuList')
  if (cachedMenuList) {
    try {
      return JSON.parse(cachedMenuList)
    } catch (error) {
      console.error('Failed to parse menu list from localStorage:', error)
    }
  }
  return []
}

// 保存菜单列表到localStorage
export function saveMenuList(menuList) {
  localStorage.setItem('menuList', JSON.stringify(menuList))
}

// 添加菜单项
export function addMenuItem(menuList, parentId, newItem) {
  if (parentId === '0') {
    // 添加到根目录
    menuList.push(newItem)
  } else {
    // 查找父节点并添加到子菜单
    findMenuItemById(menuList, parentId).children.push(newItem)
  }
  return menuList
}

// 删除菜单项
export function deleteMenuItem(menuList, id) {
  for (let i = 0; i < menuList.length; i++) {
    if (menuList[i].id === id) {
      menuList.splice(i, 1)
      return menuList
    }
    if (menuList[i].children && menuList[i].children.length > 0) {
      deleteMenuItem(menuList[i].children, id)
    }
  }
  return menuList
}

// 更新菜单项
export function updateMenuItem(menuList, updatedItem) {
  const menuItem = findMenuItemById(menuList, updatedItem.id)
  if (menuItem) {
    Object.assign(menuItem, updatedItem)
  }
  return menuList
}

// 根据ID查找菜单项
function findMenuItemById(menuList, id) {
  for (const menuItem of menuList) {
    if (menuItem.id === id) {
      return menuItem
    }
    if (menuItem.children && menuItem.children.length > 0) {
      const found = findMenuItemById(menuItem.children, id)
      if (found) {
        return found
      }
    }
  }
  return null
}

// 根据路径查找菜单项
export function findMenuItemByPath(menuList, path) {
  for (const menuItem of menuList) {
    if (menuItem.path === path) {
      return menuItem
    }
    if (menuItem.children && menuItem.children.length > 0) {
      const found = findMenuItemByPath(menuItem.children, path)
      if (found) {
        return found
      }
    }
  }
  return null
}

// 获取所有父菜单路径
export function getParentMenuPaths(menuList, path) {
  const paths = []
  findParentPaths(menuList, path, paths)
  return paths
}

function findParentPaths(menuList, targetPath, paths) {
  for (const menuItem of menuList) {
    if (menuItem.path === targetPath) {
      paths.unshift(menuItem.path)
      return true
    }
    if (menuItem.children && menuItem.children.length > 0) {
      if (findParentPaths(menuItem.children, targetPath, paths)) {
        paths.unshift(menuItem.path)
        return true
      }
    }
  }
  return false
}

// 排序菜单列表
export function sortMenuList(menuList) {
  // 按sort字段排序
  menuList.sort((a, b) => a.sort - b.sort)
  
  // 递归排序子菜单
  menuList.forEach(menu => {
    if (menu.children && menu.children.length > 0) {
      sortMenuList(menu.children)
    }
  })
  
  return menuList
}

// 生成唯一ID
export function generateUniqueId(menuList) {
  let maxId = 0
  
  function findMaxId(list) {
    list.forEach(menu => {
      const id = parseInt(menu.id)
      if (id > maxId) {
        maxId = id
      }
      if (menu.children && menu.children.length > 0) {
        findMaxId(menu.children)
      }
    })
  }
  
  findMaxId(menuList)
  return `${maxId + 1}`
}

// 展开所有菜单
export function expandAllMenus(menuList) {
  menuList.forEach(menu => {
    menu.expanded = true
    if (menu.children && menu.children.length > 0) {
      expandAllMenus(menu.children)
    }
  })
  return menuList
}

// 折叠所有菜单
export function collapseAllMenus(menuList) {
  menuList.forEach(menu => {
    menu.expanded = false
    if (menu.children && menu.children.length > 0) {
      collapseAllMenus(menu.children)
    }
  })
  return menuList
}

// 检查菜单是否有子菜单
export function hasChildren(menuItem) {
  return menuItem.children && menuItem.children.length > 0
}

// 检查菜单是否为叶子节点
export function isLeafNode(menuItem) {
  return !hasChildren(menuItem)
}

// 获取菜单深度
export function getMenuDepth(menuItem) {
  if (!hasChildren(menuItem)) {
    return 1
  }
  let maxDepth = 0
  menuItem.children.forEach(child => {
    const depth = getMenuDepth(child)
    if (depth > maxDepth) {
      maxDepth = depth
    }
  })
  return maxDepth + 1
}

// 获取所有叶子节点
export function getAllLeafNodes(menuList) {
  const leafNodes = []
  
  function findLeafNodes(list) {
    list.forEach(menu => {
      if (isLeafNode(menu)) {
        leafNodes.push(menu)
      } else if (menu.children && menu.children.length > 0) {
        findLeafNodes(menu.children)
      }
    })
  }
  
  findLeafNodes(menuList)
  return leafNodes
}

// 获取所有菜单项
export function getAllMenuItems(menuList) {
  const allItems = []
  
  function findAllItems(list) {
    list.forEach(menu => {
      allItems.push(menu)
      if (menu.children && menu.children.length > 0) {
        findAllItems(menu.children)
      }
    })
  }
  
  findAllItems(menuList)
  return allItems
}

// 检查菜单路径是否存在
export function menuPathExists(menuList, path) {
  return !!findMenuItemByPath(menuList, path)
}

// 检查菜单名称是否存在
export function menuNameExists(menuList, name) {
  const allItems = getAllMenuItems(menuList)
  return allItems.some(item => item.name === name)
}

// 格式化菜单路径
export function formatMenuPath(path) {
  // 确保路径以/开头
  if (!path.startsWith('/')) {
    path = '/' + path
  }
  // 确保路径不包含连续的/
  path = path.replace(/\/+/g, '/')
  // 确保路径不以/结尾（除非是根路径）
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1)
  }
  return path
}

// 生成菜单路径（基于父路径和当前路径）
export function generateMenuPath(parentPath, currentPath) {
  // 如果当前路径已经是完整路径，直接返回
  if (currentPath.startsWith('/')) {
    return formatMenuPath(currentPath)
  }
  
  // 否则，基于父路径生成完整路径
  let path = parentPath || ''
  if (!path.endsWith('/')) {
    path += '/'
  }
  path += currentPath
  
  return formatMenuPath(path)
}