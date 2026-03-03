chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-auto-scroll') {
    chrome.storage.sync.get(['autoScrollEnabled'], (result) => {
      const newState = !result.autoScrollEnabled;
      chrome.storage.sync.set({ autoScrollEnabled: newState });
    });
  }
});

