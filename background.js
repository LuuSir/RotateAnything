chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message?.tabId) {
    sendResponse({ ok: false, error: '未找到当前标签页' });
    return;
  }

  if (message.type === 'startRotate') {
    sendRotateMessage(message.tabId, message.deg).then(
      () => sendResponse({ ok: true }),
      error => sendResponse({ ok: false, error: error.message })
    );
    return true;
  }

  if (message.type === 'resetPage') {
    chrome.tabs.reload(message.tabId)
      .then(() => sendResponse({ ok: true }))
      .catch(error => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  sendResponse({ ok: false, error: '未知操作' });
});

async function sendRotateMessage(tabId, deg) {
  const message = { type: 'startRotate', deg };

  try {
    await chrome.tabs.sendMessage(tabId, message);
  } catch (error) {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
    await chrome.tabs.sendMessage(tabId, message);
  }
}