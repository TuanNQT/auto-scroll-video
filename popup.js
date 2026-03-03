const toggleSwitch = document.getElementById('toggleSwitch');
const statusText = document.getElementById('status');
const settingsBtn = document.getElementById('settingsBtn');

chrome.storage.sync.get(['autoScrollEnabled'], (result) => {
  const enabled = result.autoScrollEnabled !== false;
  toggleSwitch.checked = enabled;
  updateStatus(enabled);
});

toggleSwitch.addEventListener('change', (e) => {
  const enabled = e.target.checked;
  chrome.storage.sync.set({ autoScrollEnabled: enabled });
  updateStatus(enabled);
});

settingsBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'settings.html' });
});

function updateStatus(enabled) {
  statusText.textContent = enabled ? 'Đang bật' : 'Đã tắt';
  statusText.style.color = enabled ? '#1877f2' : '#65676b';
}

