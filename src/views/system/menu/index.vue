<template>
  <div class="menu-management">
    <div class="menu-header">
      <el-button type="primary" @click="handleAddMenu">{{ $t('menu.addMenu') }}</el-button>
      <el-button @click="handleExpandAll">{{ $t('menu.expandAll') }}</el-button>
      <el-button @click="handleCollapseAll">{{ $t('menu.collapseAll') }}</el-button>
      <el-button @click="handleRefresh">{{ $t('menu.refresh') }}</el-button>
      <el-input
        v-model="searchText"
        placeholder="{{ $t('menu.searchPlaceholder') }}"
        style="width: 200px; margin-left: auto;"
        clearable
        @input="handleSearch"
      >
        <i slot="prefix" class="el-input__icon el-icon-search"></i>
      </el-input>
    </div>

    <el-table
      :data="filteredMenuList"
      :row-key="getRowKey"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      style="width: 100%;"
      border
    >
      <el-table-column prop="sort" label="{{ $t('menu.sort') }}" width="80" align="center">
        <template slot-scope="scope">
          <el-input-number
            v-model="scope.row.sort"
            :min="0"
            :max="999"
            :disabled="scope.row.disabled"
            @change="handleSortChange(scope.row)"
          />
        </template>
      </el-table-column>

      <el-table-column prop="title" label="{{ $t('menu.title') }}">
        <template slot-scope="scope">
          <div class="menu-title">
            <svg-icon v-if="scope.row.icon" :icon-class="scope.row.icon" style="margin-right: 8px;" />
            {{ scope.row.title }}
            <el-tag v-if="scope.row.badge" :type="scope.row.badgeType || 'info'" size="mini" style="margin-left: 8px;">
              {{ scope.row.badge }}
            </el-tag>
            <el-tag v-if="scope.row.locked" type="success" size="mini" style="margin-left: 8px;">
              {{ $t('menu.locked') }}
            </el-tag>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="name" label="{{ $t('menu.name') }}" width="150" />
      <el-table-column prop="path" label="{{ $t('menu.path') }}" width="200" />
      <el-table-column prop="component" label="{{ $t('menu.component') }}" width="200" />

      <el-table-column prop="hidden" label="{{ $t('menu.hidden') }}" width="100" align="center">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.hidden" :disabled="scope.row.disabled" @change="handleHiddenChange(scope.row)" />
        </template>
      </el-table-column>

      <el-table-column prop="disabled" label="{{ $t('menu.disabled') }}" width="100" align="center">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.disabled" @change="handleDisabledChange(scope.row)" />
        </template>
      </el-table-column>

      <el-table-column prop="alwaysShow" label="{{ $t('menu.alwaysShow') }}" width="120" align="center">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.alwaysShow" :disabled="scope.row.disabled" @change="handleAlwaysShowChange(scope.row)" />
        </template>
      </el-table-column>

      <el-table-column label="{{ $t('menu.operation') }}" width="200" align="center">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="handleAddSubMenu(scope.row)">
            {{ $t('menu.addSubMenu') }}
          </el-button>
          <el-button type="text" size="small" @click="handleEditMenu(scope.row)">
            {{ $t('menu.edit') }}
          </el-button>
          <el-button type="text" size="small" @click="handleDeleteMenu(scope.row)" :disabled="scope.row.disabled">
            {{ $t('menu.delete') }}
          </el-button>
          <el-button type="text" size="small" @click="handleToggleLock(scope.row)" :disabled="scope.row.disabled">
            {{ scope.row.locked ? $t('menu.unlock') : $t('menu.lock') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 菜单编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="{{ $t('menu.title') }}" prop="title">
          <el-input v-model="formData.title" placeholder="{{ $t('menu.enterTitle') }}" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.name') }}" prop="name">
          <el-input v-model="formData.name" placeholder="{{ $t('menu.enterName') }}" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.path') }}" prop="path">
          <el-input v-model="formData.path" placeholder="{{ $t('menu.enterPath') }}" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.component') }}">
          <el-input v-model="formData.component" placeholder="{{ $t('menu.enterComponent') }}" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.icon') }}">
          <el-select v-model="formData.icon" placeholder="{{ $t('menu.selectIcon') }}" style="width: 100%;">
            <el-option
              v-for="icon in iconList"
              :key="icon"
              :label="icon"
              :value="icon"
            >
              <span style="display: flex; align-items: center;">
                <svg-icon :icon-class="icon" style="margin-right: 8px;" />
                {{ icon }}
              </span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="{{ $t('menu.badge') }}">
          <el-input v-model="formData.badge" placeholder="{{ $t('menu.enterBadge') }}" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.badgeType') }}">
          <el-select v-model="formData.badgeType" placeholder="{{ $t('menu.selectBadgeType') }}" style="width: 100%;">
            <el-option label="primary" value="primary" />
            <el-option label="success" value="success" />
            <el-option label="warning" value="warning" />
            <el-option label="danger" value="danger" />
            <el-option label="info" value="info" />
          </el-select>
        </el-form-item>

        <el-form-item label="{{ $t('menu.sort') }}">
          <el-input-number v-model="formData.sort" :min="0" :max="999" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.hidden') }}">
          <el-switch v-model="formData.hidden" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.disabled') }}">
          <el-switch v-model="formData.disabled" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.alwaysShow') }}">
          <el-switch v-model="formData.alwaysShow" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.redirect') }}">
          <el-input v-model="formData.redirect" placeholder="{{ $t('menu.enterRedirect') }}" />
        </el-form-item>

        <el-form-item label="{{ $t('menu.permissions') }}">
          <el-input v-model="formData.permissions" placeholder="{{ $t('menu.enterPermissions') }}" />
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSubmit">
          {{ $t('common.submit') }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import iconList from '@/utils/generator/icon.json'
import { initMenuList, getMenuList, saveMenuList, addMenuItem, updateMenuItem, deleteMenuItem, sortMenuList, generateUniqueId, menuPathExists, menuNameExists } from '@/utils/menuInit'

export default {
  name: 'MenuManagement',
  data() {
    return {
      menuList: [],
      filteredMenuList: [],
      searchText: '',
      dialogVisible: false,
      dialogTitle: '',
      formData: {},
      formRules: {
        title: [
          { required: true, message: this.$t('menu.titleRequired'), trigger: 'blur' }
        ],
        name: [
          { required: true, message: this.$t('menu.nameRequired'), trigger: 'blur' },
          { validator: this.validateMenuName, trigger: 'blur' }
        ],
        path: [
          { required: true, message: this.$t('menu.pathRequired'), trigger: 'blur' },
          { validator: this.validateMenuPath, trigger: 'blur' }
        ]
      },
      iconList: [],
      parentMenu: null,
      maxMenuDepth: 5 // 最大菜单深度限制
    }
  },
  computed: {
    ...mapGetters(['sidebar'])
  },
  created() {
    // 初始化菜单列表到localStorage
    initMenuList()
    this.loadMenuList()
    this.loadIconList()
  },
  methods: {
    loadMenuList() {
      // 从localStorage获取菜单列表
      this.menuList = getMenuList()
      this.filteredMenuList = this.menuList
    },
    loadIconList() {
      // 直接从本地JSON文件加载图标列表，并添加"el-icon-"前缀
      this.iconList = iconList.map(icon => `el-icon-${icon}`)
    },
    getRowKey(row) {
      return row.id
    },
    handleAddMenu() {
      this.parentMenu = null
      this.dialogTitle = this.$t('menu.addMenu')
      this.formData = {
        id: generateUniqueId(this.menuList),
        sort: 0,
        hidden: false,
        disabled: false,
        alwaysShow: false,
        children: []
      }
      this.dialogVisible = true
    },
    handleAddSubMenu(parentMenu) {
      // 检查菜单深度
      const depth = this.getMenuDepth(parentMenu)
      if (depth >= this.maxMenuDepth) {
        this.$message.warning(`菜单层级不能超过${this.maxMenuDepth}级`)
        return
      }

      this.parentMenu = parentMenu
      this.dialogTitle = this.$t('menu.addSubMenu')
      this.formData = {
        id: generateUniqueId(this.menuList),
        parentId: parentMenu.id,
        sort: parentMenu.children.length || 0,
        hidden: false,
        disabled: false,
        alwaysShow: false,
        children: []
      }
      this.dialogVisible = true
    },
    handleEditMenu(menu) {
      this.parentMenu = null
      this.dialogTitle = this.$t('menu.editMenu')
      this.formData = JSON.parse(JSON.stringify(menu))
      this.dialogVisible = true
    },
    handleDeleteMenu(menu) {
      this.$confirm(this.$t('menu.deleteConfirm'), this.$t('common.confirm'), { 
        type: 'warning'
      }).then(() => {
        // 删除菜单项
        this.menuList = deleteMenuItem(this.menuList, menu.id)
        // 保存到localStorage
        this.updateMenuCache()
        // 重新加载菜单列表
        this.loadMenuList()
        this.$message.success(this.$t('menu.deleteSuccess'))
      }).catch(() => {}) 
    },
    handleToggleLock(menu) {
      menu.locked = !menu.locked
      this.updateMenuCache()
    },
    handleSortChange(menu) {
      this.updateMenuCache()
    },
    handleHiddenChange(menu) {
      this.updateMenuCache()
    },
    handleDisabledChange(menu) {
      this.updateMenuCache()
    },
    handleAlwaysShowChange(menu) {
      this.updateMenuCache()
    },
    handleSubmit() {
      this.$refs.formRef.validate((valid) => {
        if (valid) {
          const menuData = JSON.parse(JSON.stringify(this.formData))
          delete menuData.children

          if (menuData.id) {
            // 更新菜单项
            this.menuList = updateMenuItem(this.menuList, menuData)
          } else {
            // 添加菜单项
            const parentId = this.parentMenu ? this.parentMenu.id : '0'
            this.menuList = addMenuItem(this.menuList, parentId, menuData)
          }

          // 排序菜单列表
          this.menuList = sortMenuList(this.menuList)
          // 保存到localStorage
          this.updateMenuCache()
          // 关闭对话框并重新加载菜单列表
          this.dialogVisible = false
          this.loadMenuList()
          this.$message.success(this.$t('menu.operationSuccess'))
        }
      })
    },
    handleDialogClose() {
      this.formData = {}
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
      }
    },
    handleExpandAll() {
      this.$nextTick(() => {
        this.$refs.table.store.states.tree.expandAll = true
      })
    },
    handleCollapseAll() {
      this.$nextTick(() => {
        this.$refs.table.store.states.tree.expandAll = false
      })
    },
    handleRefresh() {
      this.loadMenuList()
    },
    handleSearch() {
      if (!this.searchText) {
        this.filteredMenuList = this.menuList
        return
      }

      const filterMenu = (menuList) => {
        return menuList.filter(menu => {
          if (menu.title.includes(this.searchText)) {
            return true
          }
          if (menu.children && menu.children.length > 0) {
            menu.children = filterMenu(menu.children)
            return menu.children.length > 0
          }
          return false
        })
      }

      this.filteredMenuList = filterMenu(JSON.parse(JSON.stringify(this.menuList)))
    },
    updateMenuCache() {
      // 更新菜单缓存
      saveMenuList(this.menuList)
      // 通知侧边栏更新菜单
      this.$store.dispatch('app/updateMenuList', this.menuList)
    },
    validateMenuName(rule, value, callback) {
      if (menuNameExists(this.menuList, value)) {
        callback(new Error(this.$t('menu.nameExists')))
      } else {
        callback()
      }
    },
    validateMenuPath(rule, value, callback) {
      if (menuPathExists(this.menuList, value)) {
        callback(new Error(this.$t('menu.pathExists')))
      } else {
        callback()
      }
    },
    getMenuDepth(menuItem) {
      let depth = 1
      while (menuItem.parentId) {
        depth++
        menuItem = this.findMenuItemById(this.menuList, menuItem.parentId)
        if (!menuItem) break
      }
      return depth
    },
    findMenuItemById(menuList, id) {
      for (const menuItem of menuList) {
        if (menuItem.id === id) {
          return menuItem
        }
        if (menuItem.children && menuItem.children.length > 0) {
          const found = this.findMenuItemById(menuItem.children, id)
          if (found) {
            return found
          }
        }
      }
      return null
    }
  }
}
</script>

<style scoped>
.menu-management {
  padding: 20px;
}

.menu-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.menu-title {
  display: flex;
  align-items: center;
}

.dialog-footer {
  text-align: right;
}
</style>
