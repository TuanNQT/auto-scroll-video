(() => {
  let isEnabled = true;
  let processedVideos = new WeakSet();
  let currentVideo = null;
  let domObserver = null;
  let scrollDelay = 500;
  let facebookScrollMethod = 'keyboard';
  let youtubeScrollMethod = 'keyboard';

  function isReelsPage() {
    return (
      window.location.pathname.includes("/reel/") ||
      window.location.pathname.includes("/reels/")
    );
  }

  function isShortsPage() {
    return window.location.pathname.includes("/shorts/");
  }

  function isVideoPage() {
    return isReelsPage() || isShortsPage();
  }

  function scrollToNextReel() {
    if (isShortsPage()) {
      scrollYouTubeShorts();
    } else if (isReelsPage()) {
      scrollFacebookReels();
    }
  }

  function scrollFacebookReels() {
    if (facebookScrollMethod === 'scroll') {
      window.scrollBy({
        top: window.innerHeight,
        behavior: 'smooth'
      });
    } else {
      const event = new KeyboardEvent("keydown", {
        key: "ArrowDown",
        code: "ArrowDown",
        keyCode: 40,
        which: 40,
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(event);
    }
  }

  function scrollYouTubeShorts() {
    if (youtubeScrollMethod === 'click') {
      const nextButton = document.querySelector('button[aria-label="Next video"], #navigation-button-down button');
      if (nextButton) {
        nextButton.click();
        return;
      }
    }

    if (youtubeScrollMethod === 'scroll') {
      const shortsContainer = document.querySelector('ytd-shorts');
      if (shortsContainer) {
        shortsContainer.scrollBy({
          top: window.innerHeight,
          behavior: 'smooth'
        });
      } else {
        window.scrollBy({
          top: window.innerHeight,
          behavior: 'smooth'
        });
      }
    } else {
      const shortsContainer = document.querySelector('ytd-shorts');
      if (shortsContainer) {
        const event = new KeyboardEvent("keydown", {
          key: "ArrowDown",
          code: "ArrowDown",
          keyCode: 40,
          which: 40,
          bubbles: true,
          cancelable: true,
        });
        shortsContainer.dispatchEvent(event);
      } else {
        document.dispatchEvent(new KeyboardEvent("keydown", {
          key: "ArrowDown",
          code: "ArrowDown",
          keyCode: 40,
          which: 40,
          bubbles: true,
          cancelable: true,
        }));
      }
    }
  }

  function attachVideoListener(video) {
    if (processedVideos.has(video)) return;

    processedVideos.add(video);
    currentVideo = video;

    video.addEventListener("ended", () => {
      if (!isEnabled || !isVideoPage()) return;

      setTimeout(() => {
        scrollToNextReel();
      }, scrollDelay);
    });

    video.addEventListener("play", () => {
      currentVideo = video;
    });
  }

  function observeVideos() {
    const videos = document.querySelectorAll("video");
    videos.forEach((video) => attachVideoListener(video));
  }

  function startObserving() {
    if (domObserver) return;

    domObserver = new MutationObserver((mutations) => {
      if (!isVideoPage()) return;

      for (const mutation of mutations) {
        if (mutation.addedNodes.length) {
          observeVideos();
        }
      }
    });

    if (document.body) {
      domObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  }

  function init() {
    if (isVideoPage()) {
      observeVideos();
      startObserving();
    }
  }

  chrome.storage.sync.get(["autoScrollEnabled", "scrollDelay", "facebookScrollMethod", "youtubeScrollMethod"], (result) => {
    isEnabled = result.autoScrollEnabled !== false;
    scrollDelay = result.scrollDelay || 500;
    facebookScrollMethod = result.facebookScrollMethod || 'keyboard';
    youtubeScrollMethod = result.youtubeScrollMethod || 'keyboard';
    init();
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.autoScrollEnabled) {
      isEnabled = changes.autoScrollEnabled.newValue;
    }
    if (changes.scrollDelay) {
      scrollDelay = changes.scrollDelay.newValue;
    }
    if (changes.facebookScrollMethod) {
      facebookScrollMethod = changes.facebookScrollMethod.newValue;
    }
    if (changes.youtubeScrollMethod) {
      youtubeScrollMethod = changes.youtubeScrollMethod.newValue;
    }
  });

  const urlObserver = new MutationObserver(() => {
    if (isVideoPage()) {
      observeVideos();
      startObserving();
    }
  });

  if (document.querySelector("title")) {
    urlObserver.observe(document.querySelector("title"), {
      childList: true,
      subtree: true,
    });
  }
})();
