/**
 * 全局配置文件
 * 上线前只需修改这里的地址即可
 */

// 后端 API 地址
// 开发时：使用电脑局域网 IP（手机和电脑需连同一 WiFi）
// 上线时：替换为你的真实服务器域名，如 https://api.yourdomain.com
export const SERVER_URL = 'http://172.16.32.158:3000'
export const BASE_URL = `${SERVER_URL}/api`

/**
 * 将后端返回的相对路径头像转为完整 URL
 * 例如: /uploads/avatars/xxx.png → http://172.16.32.158:3000/uploads/avatars/xxx.png
 */
export function getAvatarUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${SERVER_URL}${path}`
}
