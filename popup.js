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
    alert(`当前页面无法使用元素旋转工具：${error.message}`);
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

const scaleInput = document.getElementById('scale');
const scaleValue = document.getElementById('scaleValue');

scaleInput.oninput = async () => {
  const scale = Number(scaleInput.value);
  scaleValue.value = `${scale}%`;
  scaleValue.textContent = `${scale}%`;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      await chrome.runtime.sendMessage({
        type: 'setScale',
        tabId: tab.id,
        scale: scale / 100
      });
    }
  } catch (error) {
    console.error('无法调整元素大小:', error);
  }
};
