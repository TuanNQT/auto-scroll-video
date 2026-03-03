const delayInput = document.getElementById('delayInput');
const facebookScrollMethod = document.getElementById('facebookScrollMethod');
const youtubeScrollMethod = document.getElementById('youtubeScrollMethod');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const statusMessage = document.getElementById('statusMessage');

const DEFAULT_DELAY = 500;
const DEFAULT_FB_METHOD = 'keyboard';
const DEFAULT_YT_METHOD = 'keyboard';

function loadSettings() {
  chrome.storage.sync.get(['scrollDelay', 'facebookScrollMethod', 'youtubeScrollMethod'], (result) => {
    delayInput.value = result.scrollDelay || DEFAULT_DELAY;
    facebookScrollMethod.value = result.facebookScrollMethod || DEFAULT_FB_METHOD;
    youtubeScrollMethod.value = result.youtubeScrollMethod || DEFAULT_YT_METHOD;
  });
}

function saveSettings() {
  const delay = parseInt(delayInput.value);

  if (isNaN(delay) || delay < 0 || delay > 5000) {
    showMessage('Vui lòng nhập giá trị từ 0 đến 5000 ms', 'error');
    return;
  }

  chrome.storage.sync.set({
    scrollDelay: delay,
    facebookScrollMethod: facebookScrollMethod.value,
    youtubeScrollMethod: youtubeScrollMethod.value
  }, () => {
    showMessage('Đã lưu cài đặt thành công!', 'success');
  });
}

function resetSettings() {
  delayInput.value = DEFAULT_DELAY;
  facebookScrollMethod.value = DEFAULT_FB_METHOD;
  youtubeScrollMethod.value = DEFAULT_YT_METHOD;

  chrome.storage.sync.set({
    scrollDelay: DEFAULT_DELAY,
    facebookScrollMethod: DEFAULT_FB_METHOD,
    youtubeScrollMethod: DEFAULT_YT_METHOD
  }, () => {
    showMessage('Đã đặt lại về mặc định!', 'success');
  });
}

function showMessage(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;

  setTimeout(() => {
    statusMessage.className = 'status-message';
  }, 3000);
}

saveBtn.addEventListener('click', saveSettings);
resetBtn.addEventListener('click', resetSettings);

delayInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveSettings();
  }
});

loadSettings();

