document.getElementById('startBtn').onclick = async () => {
  const input = document.getElementById('deg');
  const deg = Number(input.value);

  if (!Number.isFinite(deg)) {
    input.focus();
    return;
  }

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      throw new Error('未找到当前标签页');
    }

    const response = await chrome.runtime.sendMessage({
      type: "startRotate",
      tabId: tab.id,
      deg
    });
    if (!response?.ok) {
      throw new Error(response?.error || '无法连接当前页面');
    }
    window.close();
  } catch (error) {
    console.error('无法开启元素选择器:', error);
    alert('当前页面无法使用元素旋转工具，请换一个普通网页标签页重试。');
  }
};

document.getElementById('resetBtn').onclick = async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      await chrome.runtime.sendMessage({ type: "resetPage", tabId: tab.id });
    }
  } catch (error) {
    console.error('无法重置页面:', error);
  }
  window.close();
};
