// 查找真正的书签栏。普通脚本：页面用 <script> 引入，content script 在 manifest 里排在 content.js 前面。
//
// Chrome 登录账号同步书签后，书签栏在账号书签里，id 不再是 '1'；本地那份为空时 API 不返回它。
// folderType 是 Chrome 134 起才有的字段，取不到时（旧版 Chrome、Edge）退回 id '1'，再退回根下第一个文件夹。

function findBookmarksBarNode(rootChildren) {
  if (!rootChildren || rootChildren.length === 0) {
    return null;
  }
  const bars = rootChildren.filter(child => child.folderType === 'bookmarks-bar');
  if (bars.length > 0) {
    // 本地和账号两份书签栏同时存在时，取正在同步的那份
    return bars.find(bar => bar.syncing) || bars[0];
  }
  return rootChildren.find(child => child.id === '1') || rootChildren[0];
}

// 只能在能调 chrome.bookmarks 的页面里用，content script 里用不了
function getBookmarksBarNode() {
  return new Promise((resolve) => {
    chrome.bookmarks.getTree(function (tree) {
      resolve(tree && tree[0] ? findBookmarksBarNode(tree[0].children) : null);
    });
  });
}

function getBookmarksBarId() {
  return getBookmarksBarNode().then(bar => (bar ? bar.id : '1'));
}
